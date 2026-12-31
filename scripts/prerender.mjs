// يحوّل الموقع إلى صفحات HTML كاملة بعد البناء، ويولّد خريطة الموقع وبقية الملفات المساعدة.
// يحسب تاريخ آخر تعديل لكل صفحة من بصمة محتواها، فلا يتغير التاريخ إلا إذا تغيّر المحتوى فعلاً.
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lessonText, toMarkdown } from './markdown.mjs';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(rootDir, 'dist');
const ssrDir = join(rootDir, 'node_modules', '.ssr');
const datesFile = join(rootDir, 'data', 'page-dates.json');

const config = JSON.parse(await readFile(join(rootDir, 'site.config.json'), 'utf8'));
if (process.env.SITE_URL) config.siteUrl = process.env.SITE_URL;
config.siteUrl = config.siteUrl.replace(/\/+$/, '');
if (config.siteUrl && !/^https:\/\/[^/\s]+(\/[^\s]*)?$/.test(config.siteUrl)) {
  throw new Error(`siteUrl غير صالح: "${config.siteUrl}". استخدم صيغة مثل https://example.com`);
}

const { render, imageJobs } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
const assets = (await readdir(join(rootDir, 'public'), { recursive: true })).map((f) => f.replaceAll('\\', '/'));

// الجولة الأولى لحساب البصمات، والثانية لكتابة التواريخ الصحيحة في الصفحات
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman' }).format(new Date());
const stored = existsSync(datesFile) ? JSON.parse(await readFile(datesFile, 'utf8')) : {};
const dates = {};
for (const page of render({ config, dates: {}, assets }).pages) {
  if (page.noindex) continue;
  const hash = createHash('sha256').update(page.fingerprint).digest('hex').slice(0, 16);
  const old = config.siteUrl ? stored[page.path] : undefined;
  dates[page.path] = {
    hash,
    published: old?.published ?? today,
    modified: old?.hash === hash ? old.modified : today,
  };
}
const { pages, files } = render({ config, dates, assets });

const basePath = config.siteUrl ? new URL(config.siteUrl).pathname.replace(/\/$/, '') : '';
const template = await readFile(join(dist, 'index.html'), 'utf8');
const manifest = JSON.parse(await readFile(join(dist, '.vite', 'manifest.json'), 'utf8'));
const SEO = /<!--seo-->[\s\S]*?<!--\/seo-->/;
if (!SEO.test(template) || !template.includes('<!--app-->')) {
  throw new Error('index.html لا يحتوي على علامات <!--seo--> و <!--app-->');
}

/** وسوم ملف الأداة وما يستورده من ملفات مشتركة */
function toolTags(name, prefix) {
  const entry = manifest[`src/tools/${name}.ts`];
  if (!entry) throw new Error(`لا يوجد ملف مبني للأداة ${name}`);
  const shared = new Set();
  const walk = (key) => {
    for (const dep of manifest[key].imports ?? []) {
      if (!shared.has(manifest[dep].file)) {
        shared.add(manifest[dep].file);
        walk(dep);
      }
    }
  };
  walk(`src/tools/${name}.ts`);
  return [
    ...[...shared].map((f) => `<link rel="modulepreload" href="${prefix}${f}">`),
    `<script type="module" src="${prefix}${entry.file}"></script>`,
  ].join('\n    ');
}

// التنسيق داخل الصفحة نفسها حتى لا ينتظر العرض ملفاً ثانياً
const cssFile = manifest['index.html'].css[0];
const css = (await readFile(join(dist, cssFile), 'utf8')).trim();
if (css.includes('</style')) throw new Error('ملف التنسيق يحتوي على وسم إغلاق');

// خطا النص والعناوين العربيان داخل التنسيق، والصفحة الإنجليزية لا تحتاجهما
const INLINE_FONT = /@font-face\{[^}]*url\("?data:font\/woff2[^}]*\}/g;
if (css.match(INLINE_FONT)?.length !== 4) throw new Error('خطوط أعلى الصفحة ليست داخل ملف التنسيق');
const cssFor = (lang) => (lang === 'en' ? css.replace(INLINE_FONT, '') : css);
// المتصفح يفك هذين الخطين عند أول رسم فقط، فيظهر خط بديل للحظة. طلبهما هنا يجهزهما قبل الرسم.
const fontsReady = (lang) =>
  lang === 'en' ? '' : `<script>document.fonts&&['400 1em "IBM Plex Sans Arabic"','700 1em Cairo'].map(f=>document.fonts.load(f,'ا1'))</script>`;

// بقية الخطوط المستخدمة أعلى كل صفحة
const built = await readdir(join(dist, 'assets'));
const fontTags = (lang, prefix) =>
  (lang === 'en' ? [/^cairo-latin-wght/, /^ibm-plex-sans-arabic-latin-400/] : [/^body-700-letters/, /^body-700-marks/])
    .map((name) => built.find((f) => name.test(f)))
    .map((f) => `<link rel="preload" as="font" type="font/woff2" href="${prefix}assets/${f}" crossorigin>`)
    .join('\n    ');

/** شرح الدروس كاملاً، يُضاف إلى llms-full.txt */
const fullLessons = [];
for (const page of pages) {
  let html = template.replace(SEO, () => page.head).replace('<!--app-->', () => page.body);
  html = html.replace('<html lang="ar-JO" dir="rtl">', `<html lang="${page.lang}" dir="${page.dir}">`);
  const depth = page.path.split('/').length - 1;
  const prefix = page.noindex ? `${basePath}/` : depth ? '../'.repeat(depth) : './';
  html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+\.css)"[^>]*>/, (_, file) => {
    if (file !== cssFile) throw new Error(`ملف تنسيق غير متوقع: ${file}`);
    return `${fontTags(page.lang, prefix)}\n    <style>${cssFor(page.lang).replaceAll('url(./', `url(${prefix}assets/`)}</style>${fontsReady(page.lang)}`;
  });
  if (!page.hydrate) {
    html = html
      .replace(/\s*<script type="module"[^>]*><\/script>/g, '') // صفحات المحتوى لا تحتاج JavaScript
      .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
      .replace(/\s*<link rel="preload" as="image"[^>]*>/g, '')
      .replace(/(href|src)="\.\/(assets|fonts)\//g, `$1="${prefix}$2/`);
    if (page.script) html = html.replace('</body>', () => `  ${toolTags(page.script, prefix)}\n  </body>`);
  }
  const out = join(dist, page.path.endsWith('.html') ? page.path : join(page.path, 'index.html'));
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  // نسخة نصية بجانب كل صفحة. يحوّل إليها vercel.json من يطلب Accept: text/markdown
  if (config.siteUrl && !page.noindex) {
    const url = `${config.siteUrl}/${page.path}`;
    const meta = { title: page.title, description: page.description, url, language: page.lang, updated: dates[page.path].modified };
    const front = Object.entries(meta).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
    const markdown = toMarkdown(page.body, url);
    await writeFile(join(dirname(out), 'index.md'), ['---', ...front, '---', '', markdown].join('\n'));
    if (page.path.startsWith('lessons/')) fullLessons.push(lessonText(markdown, url));
  }
}
if (fullLessons.length) files['llms-full.txt'] += ['\n## شرح الدروس كاملاً', '', ...fullLessons].join('\n');
for (const [name, content] of Object.entries(files)) await writeFile(join(dist, name), content);

// بصمة النسخة المنشورة: يتأكد منها submit.mjs قبل أن يبلّغ محركات البحث
const build = createHash('sha256').update(JSON.stringify(dates)).digest('hex').slice(0, 16);
await writeFile(
  join(dist, 'build.json'),
  JSON.stringify({ build, pages: Object.fromEntries(Object.entries(dates).map(([k, v]) => [k, v.hash])) })
);
if (config.siteUrl) await writeFile(datesFile, JSON.stringify(dates, null, 2) + '\n');

await writeFile(join(rootDir, 'node_modules', '.image-jobs.json'), JSON.stringify(imageJobs()));
await rm(join(dist, '.vite'), { recursive: true, force: true });
await rm(ssrDir, { recursive: true, force: true });

console.log(`تم توليد ${pages.length} صفحة و${Object.keys(files).length + 1} ملفات مساعدة.`);
if (!config.siteUrl) {
  console.warn(
    '\n⚠ لم يُحدد الدومين: لم يُنشأ sitemap.xml ولا روابط canonical.\n' +
      '  ضع رابط الموقع في site.config.json ثم أعد البناء قبل النشر.\n'
  );
}
