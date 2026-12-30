// يكتب تقريراً عربياً من نتائج التشغيل: reports/report.html للأستاذ، وملخصاً قصيراً لصفحة GitHub Actions.
import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT, today } from './lib.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (items, empty) => (items?.length ? `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${empty}</p>`);
const table = (head, rows) =>
  `<div class="wrap"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></div>`;
const readable = (url) => {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
};

/** ما يحتاج تدخل شخص، مرتباً بحسب الأهمية */
export function todo({ sync, submit, health, rankings }) {
  return [
    ...(health?.skipped && !health.problems ? [`لم يُفحص الموقع: ${health.skipped}`] : []),
    ...(sync?.errors ?? []),
    ...(submit?.failed ? [`لم يكتمل الإرسال لمحركات البحث: ${submit.message}`] : []),
    ...(health?.problems ?? []),
    ...(sync?.unmatched ?? []).map((v) => `فيديو جديد لم أعرف درسه من عنوانه: ${v.title} (${v.id})`),
    ...(rankings?.error ? [rankings.error] : []),
    ...(rankings?.index ?? []).filter((p) => p.indexed === false).map((p) => `لم تؤرشفها جوجل بعد: ${readable(p.url)} (${p.state})`),
  ];
}

export function html(data) {
  const { sync, submit, health, rankings, ai } = data;
  const tasks = todo(data);
  const n = (x) => Number(x ?? 0).toLocaleString('en-US');
  const position = (x) => (x ? x.toFixed(1) : 'لا يوجد');
  return `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex">
<title>تقرير موقع الأستاذ مختار ياسين ${today()}</title>
<style>
body{font:16px/1.8 "Segoe UI",Tahoma,sans-serif;max-width:860px;margin:0 auto;padding:24px 16px 60px;color:#0d1424;background:#faf8f3}
h1{font-size:1.5rem}h2{font-size:1.15rem;margin-top:2rem}
.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;background:#fff}
th,td{padding:8px 12px;text-align:start;border-bottom:1px solid #e4dfd3;vertical-align:top}th{background:#f1ece1}
li{overflow-wrap:anywhere}
</style></head><body>
<h1>تقرير الموقع، ${today()}</h1>
<h2>ما يحتاج تدخلك (${tasks.length})</h2>
${list(tasks, 'لا شيء. كل الفحوصات سليمة.')}
<h2>ما أُضيف تلقائياً</h2>
${list(
  [...(sync?.daily ? [`سؤال اليوم: ${sync.daily}`] : []), ...(sync?.added ?? []).map((v) => `فيديو: ${v.title}`), ...(sync?.changes ?? [])],
  'لا جديد منذ آخر تشغيل.'
)}
<h2>الإرسال لمحركات البحث</h2>
<p>${esc(submit?.skipped ?? (submit?.sent ? `أُرسلت ${submit.sent} صفحة عبر IndexNow. ${submit.message}.` : (submit?.message ?? 'لم يُنفذ')))}</p>
<h2>صحة الموقع</h2>
${
  health?.skipped || !health
    ? `<p>${esc(health?.skipped ?? 'لم يُنفذ')}</p>`
    : `<p>فُحصت ${health.pages} صفحة و${health.links} رابطاً خارجياً و${health.videos} فيديو. متوسط زمن الرد ${health.ms} مللي ثانية.</p>${
        health.unknown.length ? `<p>تعذر فحص هذه الروابط، وقد تكون سليمة:</p>${list(health.unknown)}` : ''
      }`
}
<h2>الترتيب في جوجل</h2>
${
  !rankings || rankings.skipped || rankings.error
    ? `<p>${esc(rankings?.skipped ?? rankings?.error ?? 'لم يُنفذ')}</p>`
    : table(
        ['آخر 28 يوماً', 'النقرات', 'مرات الظهور', 'متوسط الترتيب'],
        [
          ['الآن', n(rankings.total.clicks), n(rankings.total.impressions), position(rankings.total.position)],
          ['الفترة السابقة', n(rankings.previous.clicks), n(rankings.previous.impressions), position(rankings.previous.position)],
        ]
      ) +
      `<p>الصفحات المؤرشفة: ${rankings.index.filter((p) => p.indexed).length} من ${rankings.index.length}.</p>` +
      (rankings.opportunities.length
        ? `<h2>أين نحسّن؟</h2>${table(
            ['الكلمة', 'الصفحة', 'الترتيب', 'الظهور', 'الاقتراح'],
            rankings.opportunities.map((r) => [r.query, readable(r.page), position(r.position), n(r.impressions), r.advice])
          )}`
        : '') +
      (rankings.top.length
        ? `<h2>أكثر الكلمات نقراً</h2>${table(
            ['الكلمة', 'النقرات', 'الظهور', 'الترتيب'],
            rankings.top.map((r) => [r.query, n(r.clicks), n(r.impressions), position(r.position)])
          )}`
        : '')
}
<h2>الظهور في إجابات الذكاء الاصطناعي</h2>
${
  ai?.answers
    ? `<p>آخر قياس: ${ai.date}، بنموذج Claude مع بحث الويب.</p>${table(
        ['السؤال', 'ذُكر الأستاذ؟', 'الموقع بين المصادر؟'],
        ai.answers.map((a) => [a.q, a.mentioned ? 'نعم' : 'لا', a.cited ? 'نعم' : 'لا'])
      )}`
    : `<p>${esc(ai?.skipped ?? ai?.error ?? 'لم يُنفذ')}</p>`
}
</body></html>`;
}

export async function report(data) {
  await mkdir(join(ROOT, 'reports'), { recursive: true });
  const file = join(ROOT, 'reports', 'report.html');
  await writeFile(file, html(data));
  if (process.env.GITHUB_STEP_SUMMARY) {
    // صفحة التشغيل عامة إذا كان المستودع عاماً، لذلك لا تُكتب فيها كلمات البحث
    const tasks = todo({ ...data, rankings: undefined });
    const { health, submit } = data;
    await appendFile(
      process.env.GITHUB_STEP_SUMMARY,
      `## تقرير ${today()}\n\n- الصفحات المفحوصة: ${health?.pages ?? 0}\n- المرسلة لمحركات البحث: ${submit?.sent ?? 0}\n\n### يحتاج تدخلاً\n\n${tasks.map((t) => `- ${t}`).join('\n') || 'لا شيء'}\n`
    );
  }
  return file;
}
