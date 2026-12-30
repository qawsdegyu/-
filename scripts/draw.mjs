// يرسم صوراً من HTML بمتصفح Chrome الموجود على الجهاز، ويحفظها في public.
// مسار Chrome في CHROME_PATH إن لم يكن في مكانه المعتاد.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** ملف من المشروع مكتوب داخل الصفحة نفسها، فلا يحتاج المتصفح إلى تحميل شيء */
export const inline = async (file, type) => `data:${type};base64,${(await readFile(join(root, file))).toString('base64')}`;
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** الخطوط والألوان المشتركة بين كل الصور */
export async function baseStyle() {
  const font = (family, weight, file) =>
    inline(`node_modules/${file}`, 'font/woff2').then((u) => `@font-face{font-family:${family};font-weight:${weight};src:url(${u})}`);
  const plex = '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic';
  const fonts = await Promise.all([
    font('CairoA', '200 1000', '@fontsource-variable/cairo/files/cairo-arabic-wght-normal.woff2'),
    font('CairoL', '200 1000', '@fontsource-variable/cairo/files/cairo-latin-wght-normal.woff2'),
    font('PlexA', 500, `${plex}-arabic-500-normal.woff2`),
    font('PlexL', 500, `${plex}-latin-500-normal.woff2`),
  ]);
  return `${fonts.join('')}*{box-sizing:border-box;margin:0}body{overflow:hidden;color:#fff;background:linear-gradient(150deg,#050912,#111f38);font-family:PlexA,PlexL}h1{font-family:CairoA,CairoL;font-weight:900}`;
}

/**
 * يرسم كل عنصر { file, width, height, html }، وfile مساره داخل public.
 * يرجع أسماء الصور التي كان نصها أكبر من مساحتها.
 */
export async function drawImages(jobs) {
  const chromePath = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((p) => p && existsSync(p));
  if (!chromePath) throw new Error('لم أجد Chrome. ضع مساره في CHROME_PATH');

  const queue = [...jobs];
  const overflow = [];
  const profile = await mkdtemp(join(tmpdir(), 'site-images-'));
  // خوادم GitHub تمنع عزل Chrome أحياناً، والصفحات المرسومة هنا من كتابتنا فقط
  const flags = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars'];
  const chrome = spawn(chromePath, [...flags, ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
  try {
    const portFile = join(profile, 'DevToolsActivePort');
    for (let i = 0; !existsSync(portFile) && i < 200; i++) await sleep(100);
    await sleep(200);
    const port = (await readFile(portFile, 'utf8')).split('\n')[0];

    const worker = async () => {
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      const ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise((resolve, reject) => ((ws.onopen = resolve), (ws.onerror = reject)));
      const waiting = new Map();
      let id = 0;
      ws.onmessage = ({ data: raw }) => {
        const m = JSON.parse(raw);
        waiting.get(m.id)?.(m);
        waiting.delete(m.id);
      };
      const send = (method, params = {}) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error(`لم يرد المتصفح على ${method}`)), 15_000);
          waiting.set(++id, (m) => {
            clearTimeout(timer);
            if (m.error) reject(new Error(m.error.message));
            else resolve(m.result);
          });
          ws.send(JSON.stringify({ id, method, params }));
        });
      const { frameTree } = await send('Page.getFrameTree');
      for (let job; (job = queue.shift()); ) {
        const { width, height, html } = job;
        await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
        await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
        const { result } = await send('Runtime.evaluate', {
          expression: `document.fonts.ready
            .then(()=>new Promise((done)=>{setTimeout(done,1000);requestAnimationFrame(()=>requestAnimationFrame(done))}))
            .then(()=>document.documentElement.scrollHeight>innerHeight||[...document.querySelectorAll('ul')].some(u=>u.scrollHeight>u.clientHeight+1))`,
          awaitPromise: true,
          returnByValue: true,
        });
        if (result.value) overflow.push(job.file);
        // أول لقطة بعد تغيير المقاس قد تخرج بالمقاس القديم، فننتظر حتى تتطابق لقطتان متتاليتان
        const format = job.file.endsWith('.webp') ? 'webp' : 'jpeg';
        const capture = () => send('Page.captureScreenshot', { format, quality: 82, clip: { x: 0, y: 0, width, height, scale: 1 } });
        let shot = await capture();
        for (let i = 0, before; i < 20 && shot.data !== before; i++) {
          before = shot.data;
          await sleep(150);
          shot = await capture();
        }
        const out = join(root, 'public', job.file);
        await mkdir(dirname(out), { recursive: true });
        await writeFile(out, Buffer.from(shot.data, 'base64'));
      }
      ws.close();
    };
    await Promise.all(Array.from({ length: Math.min(3, jobs.length) }, worker));
  } finally {
    chrome.kill();
    await sleep(500);
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
  }
  return overflow;
}
