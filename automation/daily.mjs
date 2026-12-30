// سؤال اليوم: يختار كل يوم سؤالاً من بنك أسئلة الموقع ويضيفه إلى data/daily.json، ويرسم صورته الجاهزة للمشاركة.
// يختار فقط ولا يكتب أسئلة جديدة، فكل ما يُنشر مرّ على اختبارات بنك الأسئلة.
import { existsSync } from 'node:fs';
import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { baseStyle, drawImages, esc, inline } from '../scripts/draw.mjs';
import { dayLabel } from '../src/seo/dates.ts';
import { LESSON_INDEX, unitOf } from '../src/seo/lessonIndex.ts';
import { LETTERS, QUESTIONS } from '../src/seo/questions.ts';
import { ROOT, readJson, today, writeJson } from './lib.mjs';

const FILE = 'data/daily.json';
const IMAGES = join(ROOT, 'public', 'images', 'daily');
/** عدد الصور التي نحتفظ بها، بعدد الأيام الظاهرة في الصفحة */
const KEEP = 15;

/** الفصل الثاني يُدرّس من شباط حتى نهاية آب، وهو الترتيب نفسه في الامتحان التجريبي */
export const semesterOn = (date) => (/-0[2-8]-/.test(date) ? 2 : 1);

const lessonOf = (key) => LESSON_INDEX.find((l) => l.key === key);
const compare = (a, b) => a.map((x, i) => x - b[i]).find((d) => d) ?? 0;

/**
 * سؤال لم يظهر من قبل، من الفصل الحالي، من أبعد درس ظهر آخر مرة، فتدور الأسئلة على كل الدروس.
 * إذا انتهت أسئلة الفصل نأخذ من الفصل الآخر، وإذا انتهت كلها نعيد أقدمها ظهوراً.
 */
export function pick(days, date) {
  const seen = new Map(days.map((d, i) => [d.id, i]));
  const seenLesson = new Map(days.map((d, i) => [d.id.slice(0, d.id.lastIndexOf('-')), i]));
  const rank = (q) => [
    seen.has(q.id) ? 1 : 0,
    unitOf(lessonOf(q.lesson).unit).semester === semesterOn(date) ? 0 : 1,
    seen.get(q.id) ?? -1,
    seenLesson.get(q.lesson) ?? -1,
  ];
  return QUESTIONS.map((q) => ({ id: q.id, rank: rank(q) })).sort((a, b) => compare(a.rank, b.rank))[0].id;
}

/** هل نُشر سؤال هذا اليوم؟ */
export const isPublished = (days, date) => days.length > 0 && days.at(-1).date >= date;

/** بطاقة السؤال 1080×1350: المقاس الذي يظهر كاملاً في منشورات إنستغرام وفيسبوك */
export function card({ date, id }, { style, portrait, site }) {
  const q = QUESTIONS.find((x) => x.id === id);
  const lesson = lessonOf(q.lesson);
  const long = q.q.length > 90;
  const wide = Math.max(...q.options.map((o) => o.length)) > 34;
  return {
    file: `images/daily/${date}.jpg`,
    width: 1080,
    height: 1350,
    html: `<html lang="ar" dir="rtl"><meta charset="utf-8"><style>${style}
body{height:1350px;display:flex;flex-direction:column;padding:64px 64px 0}
.k{display:flex;justify-content:space-between;align-items:baseline;font-size:32px;color:#e6c372}
.k b{font-family:CairoA,CairoL;font-weight:900;font-size:52px}
.l{font-size:31px;margin-top:6px;color:#b9c3d6}
h1{font-size:${long ? 47 : 56}px;line-height:1.55;margin:34px 0 30px;text-wrap:pretty}
ul{list-style:none;padding:0;flex:1;display:flex;flex-direction:column;justify-content:center;gap:20px;min-height:0}
li{display:flex;align-items:center;gap:24px;font-size:${wide ? 34 : 39}px;line-height:1.5;padding:19px 26px;border-radius:22px;background:rgba(255,255,255,.07);border:2px solid rgba(230,195,114,.38)}
li b{flex:none;width:62px;height:62px;display:grid;place-items:center;border-radius:50%;background:#c99a3b;color:#050912;font-family:CairoA;font-size:34px}
footer{margin:34px -64px 0;padding:22px 64px;background:#c99a3b;color:#050912;display:flex;align-items:center;gap:24px;font-size:31px;line-height:1.45}
footer img{width:104px;height:104px;border-radius:50%;object-fit:cover;object-position:top;border:4px solid #050912}
footer strong{display:block;font-family:CairoA,CairoL;font-weight:900;font-size:35px}
</style><div class="k"><b>سؤال اليوم</b><span>${esc(dayLabel(date, false))}</span></div>
<div class="l">الثقافة المالية، ${esc(lesson.name)}</div>
<h1>${esc(q.q)}</h1>
<ul>${q.options.map((o, i) => `<li><b>${LETTERS[i]}</b><span>${esc(o)}</span></li>`).join('')}</ul>
<footer><img src="${portrait}" alt=""><div><strong>الأستاذ مختار ياسين</strong>الإجابة والتفسير: <bdi>${esc(site)}/daily</bdi></div></footer></html>`,
  };
}

/** يرسم بطاقات الأيام المطلوبة، ويرجع ما كان نصه أكبر من مساحته */
export async function drawCards(entries, siteUrl) {
  const site = new URL(siteUrl).hostname.replace(/^www\./, '');
  const [style, portrait] = await Promise.all([baseStyle(), inline('public/images/teacher-portrait.jpg', 'image/jpeg')]);
  return drawImages(entries.map((e) => card(e, { style, portrait, site })));
}

/** يضيف سؤال اليوم إن لم يكن موجوداً. تشغيله أكثر من مرة في اليوم لا يغيّر شيئاً */
export async function addDaily(date = today()) {
  const data = await readJson(FILE);
  if (isPublished(data.days, date)) return null;
  const id = pick(data.days, date);
  await writeJson(FILE, { ...data, days: [...data.days, { date, id }] });
  return { date, id, q: QUESTIONS.find((q) => q.id === id).q };
}

/** يرسم صورة آخر سؤال إن لم تكن مرسومة، ويحذف الصور التي خرجت من الصفحة */
export async function drawDaily(siteUrl) {
  const { days } = await readJson(FILE);
  const last = days.at(-1);
  if (last && !existsSync(join(IMAGES, `${last.date}.jpg`))) await drawCards([last], siteUrl);
  const keep = new Set(days.slice(-KEEP).map((d) => `${d.date}.jpg`));
  const files = existsSync(IMAGES) ? await readdir(IMAGES) : [];
  await Promise.all(files.filter((f) => /^\d{4}-\d\d-\d\d\.jpg$/.test(f) && !keep.has(f)).map((f) => rm(join(IMAGES, f))));
}
