// يبلّغ محركات البحث المشاركة في IndexNow (بينغ وياندكس وغيرهما) بالصفحات التي تغيّرت فقط.
// جوجل لا يشارك في IndexNow، ويكتشف التغييرات من sitemap.xml.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT, get, readJson, siteConfig, sleep, today, writeJson } from './lib.mjs';

const STATE = 'data/submitted.json';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

/** الصفحات الجديدة والمعدلة والمحذوفة منذ آخر إرسال ناجح */
export function changedPaths(sent, current) {
  const changed = Object.keys(current).filter((path) => sent[path] !== current[path]);
  const removed = Object.keys(sent).filter((path) => !(path in current));
  return [...changed, ...removed];
}

/** ينتظر حتى تصبح النسخة الجديدة هي المنشورة، حتى لا نرسل المحرك إلى نسخة قديمة */
export async function waitUntilLive(site, build, { tries = 10, wait = 15_000 } = {}) {
  for (let i = 0; i < tries; i++) {
    if (i) await sleep(wait);
    try {
      const res = await get(`${site}/build.json?t=${Date.now()}`, { tries: 1, cache: 'no-store' });
      if (res.ok && (await res.json()).build === build) return true;
    } catch {
      // لم تصل النسخة بعد
    }
  }
  return false;
}

export async function indexNow({ site, key, paths, endpoint = ENDPOINT }) {
  const res = await get(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: new URL(site).host,
      key,
      keyLocation: `${site}/${key}.txt`,
      urlList: paths.map((path) => `${site}/${path}`),
    }),
  });
  await res.body?.cancel();
  return res.status;
}

const MEANING = {
  200: 'استُلمت الروابط',
  202: 'استُلمت الروابط، والتحقق من المفتاح جارٍ',
  400: 'صيغة الطلب غير صحيحة',
  403: 'المفتاح غير مقبول: تأكد أن ملف المفتاح منشور',
  422: 'الروابط لا تطابق الدومين',
  429: 'طلبات كثيرة، نعيد المحاولة في التشغيل القادم',
};

export async function submit({ dryRun = false, endpoint, live } = {}) {
  const { siteUrl: site, indexNowKey: key } = await siteConfig();
  if (!site) return { skipped: 'لم يُحدد رابط الموقع' };
  const { build, pages } = JSON.parse(await readFile(join(ROOT, 'dist', 'build.json'), 'utf8'));
  const state = await readJson(STATE, { site, pages: {}, log: [] });
  const paths = changedPaths(state.site === site ? state.pages : {}, pages);
  if (!paths.length) return { sent: 0, message: 'لا توجد صفحات متغيرة' };
  if (dryRun) return { sent: 0, wouldSend: paths };
  if (!(await waitUntilLive(site, build, live))) return { sent: 0, failed: true, message: 'النسخة الجديدة لم تظهر على الموقع بعد' };

  const status = await indexNow({ site, key, paths, endpoint });
  const ok = status === 200 || status === 202;
  const log = [...state.log, { date: today(), count: paths.length, status }].slice(-60);
  // عند الفشل تبقى البصمات القديمة، فتُرسل الصفحات نفسها في التشغيل القادم
  await writeJson(STATE, { site, pages: ok ? pages : state.site === site ? state.pages : {}, log });
  return { sent: ok ? paths.length : 0, failed: !ok, message: MEANING[status] ?? `رد غير متوقع ${status}` };
}

if (import.meta.main) console.log(await submit({ dryRun: process.argv.includes('--dry-run') }));
