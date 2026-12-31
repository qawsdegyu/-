// يفحص الصفحات الناتجة في dist: العناوين، الأوصاف، الروابط الداخلية، الصور، والبيانات المنظمة
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const pages = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('.html'));
const problems = [];
const seen = new Map();
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const { siteUrl: configured } = JSON.parse(await readFile(join(dist, '..', 'site.config.json'), 'utf8'));
const site = (process.env.SITE_URL || configured).replace(/\/+$/, '');
const basePath = site ? new URL(site).pathname.replace(/\/$/, '') : '';
const flat = (s) => s.replace(/\s+/g, '');

for (const page of pages) {
  const html = await readFile(join(dist, page), 'utf8');
  const bad = (msg) => problems.push(`${page}: ${msg}`);
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const body = html.slice(html.indexOf('<body'));
  const text = decode(body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ''));
  const words = text.split(/\s+/).length;

  if (title.length < 20 || title.length > 70) bad(`طول العنوان ${title.length}`);
  if (page !== '404.html' && (desc.length < 80 || desc.length > 170)) bad(`طول الوصف ${desc.length}`);
  for (const v of [title, desc]) {
    if (seen.has(v)) bad(`نص مكرر مع ${seen.get(v)}`);
    seen.set(v, page);
  }
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) bad(`عدد h1 = ${h1}`);
  if (page !== '404.html' && words < 250) bad(`محتوى قليل: ${words} كلمة`);

  for (const [, img] of body.matchAll(/<img([^>]*)>/g)) if (!/alt="[^"]+"/.test(img)) bad('صورة بلا نص بديل');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|tel:|mailto:|data:)/.test(url)) continue;
    const [rawPath, rawHash] = decode(url).split('#');
    const path = decodeURIComponent(rawPath);
    const hash = rawHash && decodeURIComponent(rawHash);
    // صفحة 404 تستخدم روابط من جذر الموقع، وقد يكون الموقع داخل مجلد
    const base = path.startsWith('/') ? join(dist, path.slice(basePath.length)) : path ? resolve(dist, dirname(page), path) : join(dist, page);
    const file = existsSync(base) && !/\.\w+$/.test(base) ? join(base, 'index.html') : base;
    if (!existsSync(file)) bad(`رابط مكسور ${url}`);
    else if (hash && !(await readFile(file, 'utf8')).includes(`id="${hash}"`)) bad(`قسم غير موجود ${url}`);
  }

  const en = page.startsWith('en');
  if (!html.includes(en ? '<html lang="en" dir="ltr">' : '<html lang="ar-JO" dir="rtl">')) bad('لغة الصفحة أو اتجاهها خطأ');
  if (/undefined|NaN|\[object Object\]/.test(text)) bad('قيمة برمجية ظاهرة في النص');
  if (site && page !== '404.html') {
    const url = `${site}/${page.replaceAll('\\', '/').replace(/index\.html$/, '')}`;
    if (html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] !== url) bad('canonical خطأ');
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    if (!image?.startsWith(site) || !existsSync(join(dist, image.slice(site.length)))) bad(`صورة المشاركة غير موجودة: ${image}`);
    const markdown = join(dist, dirname(page), 'index.md');
    if (!existsSync(markdown) || !/^# .{5,}/m.test(await readFile(markdown, 'utf8'))) bad('النسخة النصية index.md مفقودة أو بلا عنوان');
  }

  const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  let types = [];
  if (graph.length) {
    if (graph.some((n) => n['@context'] !== 'https://schema.org' || !n['@type'])) bad('بيانات منظمة بلا نوع أو سياق');
    // Search Console يرفض التاريخ إذا كان بلا وقت ومنطقة زمنية
    for (const [, key, value] of JSON.stringify(graph).matchAll(/"(dateModified|datePublished|dateCreated|uploadDate)":"([^"]*)"/g)) {
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)$/.test(value) || Date.parse(value) > Date.now()) bad(`تاريخ غير صالح ${key}: ${value}`);
    }
    types = graph.map((n) => [n['@type']].flat().join('+'));
    // جوجل يشترط عنصرين على الأقل في مسار الصفحة
    if (graph.some((n) => n['@type'] === 'BreadcrumbList' && n.itemListElement.length < 2)) bad('مسار الصفحة فيه عنصر واحد');
    // كل معرّف تشير إليه الصفحة معرّف في وسومها، والدرس موضوعه الدرس لا الأستاذ
    const wp = graph.find((n) => n['@id']?.endsWith('#webpage'));
    const own = new Set(graph.map((n) => n['@id']));
    for (const id of [wp?.mainEntity?.['@id'], ...graph.map((n) => n.video?.['@id'])]) if (id && !own.has(id)) bad(`معرّف غير معرّف: ${id}`);
    if (/^(lessons|summaries)/.test(page) && (!wp?.mainEntity || [wp.about].flat().some((a) => a['@type'] === 'Person'))) bad('موضوع الصفحة خطأ في البيانات المنظمة');
    // يجب أن يكون كل سؤال وجواب في البيانات المنظمة ظاهراً في الصفحة نفسها
    for (const f of graph.filter((n) => n['@type'] === 'FAQPage').flatMap((n) => n.mainEntity)) {
      if (!flat(text).includes(flat(f.name)) || !flat(text).includes(flat(f.acceptedAnswer.text))) bad(`سؤال غير ظاهر: ${f.name}`);
    }
  } else if (page !== '404.html') bad('لا توجد بيانات منظمة');

  console.log(`${relative('.', page).padEnd(44)} ${String(words).padStart(5)} كلمة | عنوان ${title.length} | وصف ${desc.length} | ${[...new Set(types)].join(', ')}`);
}

if (existsSync(join(dist, 'sitemap.xml'))) {
  const locs = [...(await readFile(join(dist, 'sitemap.xml'), 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (locs.length !== pages.length - 1) problems.push(`sitemap.xml فيه ${locs.length} رابطاً والصفحات ${pages.length - 1}`);
  const feed = (await readFile(join(dist, 'schema-feed.jsonl'), 'utf8')).trim().split('\n').map((line) => JSON.parse(line));
  if (feed.filter((n) => n['@type'] === 'FAQPage').length < 10 || !feed.every((n) => n['@type'])) problems.push('schema-feed.jsonl ناقص');
} else console.log('sitemap.xml غير موجود لأن الدومين لم يُحدد في site.config.json');

if (problems.length) {
  console.error('\nمشاكل:\n' + problems.join('\n'));
  process.exit(1);
}
console.log('\nلا توجد مشاكل.');
