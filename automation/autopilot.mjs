// يدير الدورة كاملة:
//   prepare  تحديث البيانات ← اختبار ← بناء ← فحص. إذا أفسد التحديث شيئاً يعود إلى البيانات السابقة.
//   publish  إرسال الصفحات المتغيرة ← مراقبة ← ترتيب ← تقرير. يعمل بعد نشر dist.
// بلا كلمة: المرحلتان معاً.
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { aiVisibility } from './ai-visibility.mjs';
import { addDaily, drawDaily } from './daily.mjs';
import { ROOT, readJson, siteConfig, today, writeJson } from './lib.mjs';
import { monitorAndSave } from './monitor.mjs';
import { rankings } from './rankings.mjs';
import { report } from './report.mjs';
import { submit } from './submit.mjs';
import { syncJoAcademy } from './sync-joacademy.mjs';
import { syncYoutube } from './sync-youtube.mjs';

const DATA = ['data/videos.json', 'data/joacademy.json', 'data/daily.json'];
const npm = (script) => {
  console.log(`\n> npm run ${script}`);
  return spawnSync('npm', ['run', script, '--silent'], { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' }).status === 0;
};
const buildAndCheck = () => npm('test') && npm('build') && npm('seo:check');
const attempt = async (name, fn) => {
  try {
    return await fn();
  } catch (error) {
    console.error(`${name}: ${error.message}`);
    return { error: `${name}: ${error.message}` };
  }
};

async function prepare() {
  const before = await Promise.all(DATA.map((f) => readFile(join(ROOT, f), 'utf8')));
  const [youtube, jo, daily] = await Promise.all([
    attempt('يوتيوب', syncYoutube),
    attempt('جو أكاديمي', syncJoAcademy),
    attempt('سؤال اليوم', () => addDaily()),
  ]);
  // الصورة قبل البناء، لأن الصفحة لا تعرض زر تنزيلها إلا إذا كانت موجودة
  const card = await attempt('صورة سؤال اليوم', async () => drawDaily((await siteConfig()).siteUrl));
  const sync = {
    date: today(),
    added: youtube.added ?? [],
    unmatched: youtube.unmatched ?? [],
    changes: jo.changes ?? [],
    daily: daily?.q,
    errors: [youtube.error, jo.error, daily?.error, card?.error, ...(jo.failed ?? []).map((id) => `لم تُقرأ صفحة الدورة ${id} على جو أكاديمي`)].filter(Boolean),
  };

  if (!buildAndCheck()) {
    const after = await Promise.all(DATA.map((f) => readFile(join(ROOT, f), 'utf8')));
    if (after.every((text, i) => text === before[i])) return false;
    console.error('\nالتحديث التلقائي لم يجتز الفحص، نعود إلى البيانات السابقة');
    await Promise.all(DATA.map((f, i) => writeFile(join(ROOT, f), before[i])));
    Object.assign(sync, { added: [], changes: [], daily: undefined });
    sync.errors.push('التحديث التلقائي لم يجتز الفحص فأُلغي، وبقيت البيانات السابقة');
    if (!buildAndCheck()) return false;
  }
  await writeJson('data/sync.json', sync);
  return true;
}

async function publish() {
  const sent = await attempt('الإرسال', submit);
  if (sent.error) Object.assign(sent, { failed: true, message: sent.error });
  const health = await attempt('المراقبة', monitorAndSave);
  if (health.error) Object.assign(health, { skipped: health.error, problems: [health.error] });
  const data = {
    sync: await readJson('data/sync.json', {}),
    submit: sent,
    health,
    rankings: await attempt('الترتيب', rankings),
    ai: await attempt('الذكاء الاصطناعي', aiVisibility),
  };
  console.log(`\nالتقرير: ${await report(data)}`);
  return !sent.failed && !health.problems?.length;
}

const phase = process.argv[2];
let ok = true;
if (phase !== 'publish') ok = await prepare();
if (ok && phase !== 'prepare') ok = await publish();
if (!ok) process.exitCode = 1;
