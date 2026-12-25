// يرسم صور المشاركة (1200×630) والملخصات المصورة للدروس (1080×1350) من نصوص الموقع، ويحفظها في public.
// يعمل يدوياً بعد npm run build: npm run images. يحتاج متصفح Chrome، ومساره في CHROME_PATH إن لم يكن في مكانه المعتاد.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chromePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((p) => p && existsSync(p));
if (!chromePath) throw new Error('لم أجد Chrome. ضع مساره في CHROME_PATH');

const jobs = JSON.parse(await readFile(join(root, 'node_modules', '.image-jobs.json'), 'utf8'));
const data = async (file, type) => `data:${type};base64,${(await readFile(join(root, file))).toString('base64')}`;
const portrait = await data('public/images/teacher-portrait.jpg', 'image/jpeg');
const font = (family, weight, file) => data(`node_modules/${file}`, 'font/woff2').then((u) => `@font-face{font-family:${family};font-weight:${weight};src:url(${u})}`);
const plex = '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic';
const fonts = (
  await Promise.all([
    font('CairoA', '200 1000', '@fontsource-variable/cairo/files/cairo-arabic-wght-normal.woff2'),
    font('CairoL', '200 1000', '@fontsource-variable/cairo/files/cairo-latin-wght-normal.woff2'),
    font('PlexA', 500, `${plex}-arabic-500-normal.woff2`),
    font('PlexL', 500, `${plex}-latin-500-normal.woff2`),
  ])
).join('');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const base = `${fonts}*{box-sizing:border-box;margin:0}body{overflow:hidden;color:#fff;background:linear-gradient(150deg,#050912,#111f38);font-family:PlexA,PlexL}h1{font-family:CairoA,CairoL;font-weight:900}`;

const share = ({ text, lang }) => {
  const en = lang === 'en';
  return {
    width: 1200,
    height: 630,
    html: `<html lang="${lang}" dir="${en ? 'ltr' : 'rtl'}"><meta charset="utf-8"><style>${base}
body{display:flex}.t{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 64px}
h1{font-size:${text.length > 26 ? 66 : 80}px;line-height:1.3;text-wrap:balance}
p{font-size:34px;line-height:1.5;margin-top:26px;color:#e6c372}
.p{width:420px;height:630px;border-inline-start:6px solid #c99a3b;background:url(${portrait}) top center/cover}
</style><div class="t"><h1>${esc(text)}</h1><p>${en ? 'Financial Literacy and Accounting teacher, Jordan' : 'الأستاذ مختار ياسين، توجيهي الأردن'}</p></div><div class="p"></div></html>`,
  };
};

const lesson = ({ title, ordinal, unit, points }) => ({
  width: 1080,
  height: 1350,
  html: `<html lang="ar" dir="rtl"><meta charset="utf-8"><style>${base}
body{height:1350px;display:flex;flex-direction:column;padding:72px 72px 0}
.k{font-size:32px;color:#e6c372}h1{font-size:${title.length > 22 ? 66 : 84}px;line-height:1.3;margin:6px 0 34px}
ul{list-style:none;padding:0;flex:1;display:flex;flex-direction:column;justify-content:space-evenly}
li{font-size:${points.length > 6 ? 33 : points.length > 5 ? 36 : 40}px;line-height:1.6;padding-inline-start:30px;border-inline-start:6px solid #c99a3b}
footer{margin:34px -72px 0;padding:26px 72px;background:#c99a3b;color:#050912;display:flex;justify-content:space-between;font-size:32px}
</style><div class="k">الثقافة المالية، الوحدة ${['', 'الأولى', 'الثانية', 'الثالثة'][unit]}، ${esc(ordinal)}</div><h1>${esc(title)}</h1>
<ul>${points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
<footer><span>الأستاذ مختار ياسين</span><bdi>@mukhtar_yassen</bdi></footer></html>`,
});

const profile = await mkdtemp(join(tmpdir(), 'site-images-'));
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
try {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; !existsSync(portFile) && i < 100; i++) await sleep(100);
  await sleep(200);
  const port = (await readFile(portFile, 'utf8')).split('\n')[0];

  const worker = async (queue) => {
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
      const { width, height, html } = job.draw;
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
      const { result } = await send('Runtime.evaluate', {
        expression: `document.fonts.ready.then(()=>document.documentElement.scrollHeight>innerHeight||[...document.querySelectorAll('ul')].some(u=>u.scrollHeight>u.clientHeight+1))`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (result.value) console.warn(`⚠ النص أكبر من الصورة: ${job.file}`);
      const shot = await send('Page.captureScreenshot', { format: job.file.endsWith('.webp') ? 'webp' : 'jpeg', quality: 82 });
      const out = join(root, 'public', job.file);
      await mkdir(dirname(out), { recursive: true });
      await writeFile(out, Buffer.from(shot.data, 'base64'));
    }
    ws.close();
  };

  const queue = [
    ...jobs.share.map((j) => ({ file: j.file, draw: share(j) })),
    ...jobs.lessons.map((j) => ({ file: j.file, draw: lesson(j) })),
  ];
  const total = queue.length;
  await Promise.all([worker(queue), worker(queue), worker(queue)]);
  console.log(`رُسمت ${total} صورة.`);
} finally {
  chrome.kill();
  await sleep(500);
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
