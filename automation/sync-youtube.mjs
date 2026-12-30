// يقرأ آخر الفيديوهات الطويلة من قناة الأستاذ، ويضيف حصص الدروس إلى data/videos.json.
// يعرف الدرس من عنوان الفيديو. ما لا يعرفه يذكره في التقرير ولا ينشره.
import { LESSON_INDEX, UNITS, lessonsOf } from '../src/seo/lessonIndex.ts';
import { get, readJson, unescapeHtml, writeJson } from './lib.mjs';

/** كلمات تدل على كل درس من دروس الفصل الأول */
const TOPICS = [
  [/الدورة المحاسبية/, 'l1'],
  [/القيد المزدوج/, 'l2'],
  [/القيود المحاسبية|القيد البسيط|القيد المركب/, 'l3'],
  [/اليومية/, 'l4'],
  [/دفتر الأستاذ|الترحيل|الترصيد/, 'l5'],
  [/ميزان المراجعة/, 'l6'],
  [/القوائم المالية|قائمة الدخل|المركز المالي/, 'u2l1'],
  [/[إا]قفال/, 'u2l2'],
  [/التحليل المالي/, 'u2l3'],
  [/النسب المالية/, 'u2l4'],
  [/الأسواق المالية|السوق المالي/, 'u3l1'],
  [/الأصول المالية/, 'u3l2'],
  [/البنك المركزي/, 'u3l3'],
  [/الاستقرار (المصرفي|المالي)/, 'u3l4'],
];

/** عبارات لا تدل إلا على درس واحد من الفصل الثاني. عبارة مثل «السياسة المالية» وحدها مشتركة بين درسين، فلا نخمّن */
const TOPICS_2 = [
  [/صندوق النقد/, 's2u4l2'],
  [/البنك الدولي/, 's2u4l3'],
  [/الاقتصاد الأخضر/, 's2u5l3'],
  [/خصوصية البيانات/, 's2u6l3'],
  [/أخلاقيات/, 's2u6l4'],
  [/السياسة (التجارية|الصناعية)/, 's2u7l4'],
];

/** ثم الاسم الكامل للدرس، من الأطول إلى الأقصر */
const SECOND = LESSON_INDEX.filter((l) => l.key.startsWith('s2')).sort((a, b) => b.name.length - a.name.length);

const PROMO = /عل[ّ]?ق|بالتعليقات|كومنت|جزء من/;
const PART = /الجزء\s+(الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر)/;
const GENERATION = 2009;

/** عنوان الفيديو على يوتيوب ← نوعه ودروسه وعنوانه في الموقع، أو سبب عدم إضافته */
export function classify(title) {
  if (PROMO.test(title)) return { skip: 'promo' };
  if ((title.match(/20\d\d/g) ?? []).some((year) => Number(year) < GENERATION)) return { skip: 'old' };

  const kind = /ورقة/.test(title) ? 'worksheet' : /مراجعة(?!\s*\|)|مكثف/.test(title.replace(/ميزان المراجعة/g, '')) ? 'review' : /ملخص/.test(title) ? 'summary' : 'full';
  const part = PART.exec(title)?.[1];
  const suffix = part ? `: الجزء ${part}` : '';

  const unit = UNITS.find((u) => title.includes(u.ordinal));
  const find = (topics) => topics.filter(([pattern]) => pattern.test(title)).map(([, key]) => key);
  // إذا ذكر العنوان الفصل الثاني أو إحدى وحداته فلا نبحث في دروس الفصل الأول
  let lessons = unit?.semester === 2 || /الفصل الثاني/.test(title) ? [] : find(TOPICS);
  if (lessons.length === 0) lessons = find(TOPICS_2);
  if (lessons.length === 0) lessons = SECOND.filter((l) => title.includes(l.name)).slice(0, 1).map((l) => l.key);
  let subject = LESSON_INDEX.find((l) => l.key === lessons[0])?.name;
  if (kind === 'review' && unit && (lessons.length === 0 || /كاملة/.test(title))) {
    lessons = lessonsOf(unit.no).map((l) => l.key);
    subject = unit.ordinal;
  } else if (lessons.length > 1) {
    subject = lessons.map((key) => LESSON_INDEX.find((l) => l.key === key).name).join(' و');
  }
  if (lessons.length === 0) return { skip: 'unknown' };

  const what = { full: 'شرح', summary: 'ملخص', worksheet: 'حل ورقة عمل', review: 'مراجعة' }[kind];
  const scope = subject.startsWith('الوحدة') ? subject : `درس ${subject}`;
  return {
    kind,
    lessons,
    title: `${what} ${subject}${suffix}`,
    description: {
      full: `${part ? `الجزء ${part} من شرح` : 'شرح'} ${scope} مع الأستاذ مختار ياسين.`,
      summary: `أهم أفكار ${scope} في فيديو قصير.`,
      worksheet: `حل ورقة عمل ${scope} خطوة بخطوة.`,
      review: `مراجعة ${scope} مع الأستاذ مختار ياسين.`,
    }[kind],
  };
}

export const parseFeed = (xml) =>
  xml
    .split('<entry>')
    .slice(1)
    .map((entry) => ({
      id: /<yt:videoId>([\w-]{11})<\/yt:videoId>/.exec(entry)?.[1],
      title: unescapeHtml(/<title>([^<]+)<\/title>/.exec(entry)?.[1] ?? '').trim(),
      published: /<published>([^<]+)<\/published>/.exec(entry)?.[1] ?? '',
      short: entry.includes('/shorts/'),
    }))
    .filter((v) => v.id && v.title && !Number.isNaN(Date.parse(v.published)) && !v.short);

/** يضيف الجديد دون أن يغيّر أو يحذف الموجود */
export function merge(videos, feed, now = Date.now()) {
  const known = new Set(videos.map((v) => v.id));
  const added = [];
  const unmatched = [];
  for (const { id, title, published } of feed) {
    if (known.has(id)) continue;
    const { skip, ...video } = classify(title);
    if (!skip) added.push({ id, title: video.title, kind: video.kind, lessons: video.lessons, published, description: video.description });
    else if (skip === 'unknown' && now - Date.parse(published) < 14 * 864e5) unmatched.push({ id, title });
  }
  return { videos: [...videos, ...added].sort((a, b) => Date.parse(a.published) - Date.parse(b.published)), added, unmatched };
}

/** مدة الفيديو من صفحته، وإن لم تتوفر يُنشر بلا مدة ونحاول في المرة القادمة */
async function durationOf(id) {
  try {
    const res = await get(`https://www.youtube.com/watch?v=${id}`, { tries: 1 });
    return /itemprop="duration" content="(PT[\dHMS]+)"/.exec(await res.text())?.[1];
  } catch {
    return undefined;
  }
}

/** يقرأ القناة ويقارنها بفيديوهات الموقع، ولا يكتب شيئاً */
export async function readChannel(data) {
  // قائمة UULF هي فيديوهات القناة الطويلة دون المقاطع القصيرة
  const lists = [`playlist_id=UULF${data.channel.id.slice(2)}`, `channel_id=${data.channel.id}`];
  let feed = [];
  for (const query of lists) {
    const res = await get(`https://www.youtube.com/feeds/videos.xml?${query}`);
    if (res.ok) feed = parseFeed(await res.text());
    if (feed.length) break;
  }
  if (!feed.length) throw new Error('لم يرجع يوتيوب أي فيديو');

  return merge(data.videos, feed);
}

export async function syncYoutube() {
  const data = await readJson('data/videos.json');
  const result = await readChannel(data);
  let changed = result.added.length > 0;
  for (const video of result.videos.filter((v) => !v.duration)) {
    const duration = await durationOf(video.id);
    if (duration) {
      video.duration = duration;
      changed = true;
    }
  }
  if (changed) await writeJson('data/videos.json', { ...data, videos: result.videos });
  return { added: result.added.map((v) => ({ id: v.id, title: v.title })), unmatched: result.unmatched };
}

if (import.meta.main) console.log(await syncYoutube());
