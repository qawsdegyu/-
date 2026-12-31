import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import {
  FAQ_ITEMS,
  JO_ACADEMY_COURSES,
  EXAM_UNITS,
  ONLINE_EXAMS,
  SOCIAL_CHANNELS,
  TEACHER_INFO,
  VERIFIED_FACTS_EEAT,
  WORKSHEETS,
  faqAnswer,
} from './data/siteData';
import { videosFor } from './data/videos';
import { GLOSSARY } from './seo/glossary';
import { SEMESTER_NAME, UNITS, unitOf } from './seo/lessonIndex';
import { LESSON_PAGES } from './seo/lessons';
import { NOT_FOUND, PAGES, lessonImage, shareImage } from './seo/pages';
import type { PageCtx, PageDef, PageMeta } from './seo/pages/types';
import { createSchema, type Node, type Schema } from './seo/schema';
import { linkTerms } from './seo/termLinks';
import { KEY_POINTS } from './seo/summaries';

export interface SiteConfig {
  siteUrl: string;
  lessonsReviewedByTeacherOn: string;
  indexNowKey: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
}

export interface RenderInput {
  config: SiteConfig;
  /** تاريخ النشر وآخر تعديل لكل صفحة بحسب مسارها */
  dates: Record<string, { published: string; modified: string }>;
  /** ملفات مجلد public الموجودة فعلاً، حتى لا نشير إلى صورة غير موجودة */
  assets: string[];
}

export interface RenderedPage {
  path: string;
  title: string;
  description: string;
  head: string;
  body: string;
  lang: string;
  dir: 'rtl' | 'ltr';
  hydrate: boolean;
  script?: string;
  noindex: boolean;
  /** النص الذي تُحسب منه بصمة المحتوى، دون التواريخ والأرقام المتغيرة */
  fingerprint: string;
}

const DEFAULT_IMAGE = 'images/og-mukhtar-yassin.jpg';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const label = (iso: string) =>
  iso
    ? new Intl.DateTimeFormat('ar-JO-u-nu-latn', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso))
    : '';

const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').trim();
const slugify = (text: string) =>
  text
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');

/** يعطي كل عنوان h2 معرّفاً، ويبني منها فهرس محتويات مكان data-toc */
function withToc(html: string): string {
  const items: [id: string, text: string][] = [];
  const used = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const out = html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (_all, attrs: string, inner: string) => {
    const text = plain(inner);
    let id = / id="([^"]+)"/.exec(attrs)?.[1];
    if (!id) {
      const base = slugify(text) || 'section';
      id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      used.add(id);
      attrs += ` id="${id}"`;
    }
    items.push([id, text]);
    return `<h2${attrs}>${inner}</h2>`;
  });
  const list = items.map(([id, text]) => `<li><a href="#${id}">${text}</a></li>`).join('');
  const toc =
    items.length >= 4 ? `<details class="doc-toc"><summary>محتويات الصفحة</summary><ol>${list}</ol></details>` : '';
  const side = `<nav class="lesson-toc" aria-label="محتويات الدرس"><p>محتويات الدرس</p><ol>${list}</ol></nav>`;
  return out.replace('<div data-toc=""></div>', () => toc).replace('<div data-toc="side"></div>', () => side);
}

/** مسافة بين عنصرين يفصل بينهما التنسيق فقط، حتى لا تلتصق الكلمات عند من يقرأ النص وحده كمحركات البحث */
const spaced = (html: string) =>
  html.replace(/<\/small>(?=[\p{L}\p{N}])|<\/(?:b|strong)>(?=<(?:span|small)\b)|<\/span>(?=<span class="brand-tag")/gu, '$& ');

/**
 * محتوى الصفحة وحده، وبه نعرف هل تغيّرت. القائمة والتذييل مشتركان بين كل الصفحات،
 * وتغييرهما لا يعني أن الصفحة تغيّرت، فجوجل يتجاهل تواريخ التعديل غير الدقيقة.
 */
const contentOf = (body: string) =>
  (/<main[\s\S]*<\/main>/.exec(body)?.[0] ?? body)
    .replace(/<(\w+) data-live="">[^<]*<\/\1>/g, '')
    .replace(/<time[^>]*>[^<]*<\/time>/g, '');

export function render({ config, dates, assets }: RenderInput) {
  const site = config.siteUrl.replace(/\/+$/, '');
  const schema = createSchema(site);
  const basePath = site ? new URL(site).pathname.replace(/\/$/, '') : '';
  const has = new Set(assets);
  /** البيانات المنظمة لكل الصفحات بلا تكرار، وتُنشر أيضاً في ملف واحد */
  const structured = new Set<string>();

  const pages = [...PAGES, NOT_FOUND].map((page): RenderedPage => {
    const noindex = page === NOT_FOUND;
    const date = dates[page.path] ?? { published: '2000-01-01', modified: '2000-01-01' };
    const meta: PageMeta = { ...date, reviewedOn: config.lessonsReviewedByTeacherOn };
    const depth = page.path.split('/').length - 1;
    const ctx: PageCtx = {
      // صفحة 404 تظهر على أي مسار، لذلك تحتاج روابط من جذر الدومين
      root: noindex ? `${basePath}/` : depth ? '../'.repeat(depth) : './',
      site,
      path: page.path,
      updated: date.modified,
      updatedLabel: label(date.modified),
      reviewedLabel: label(config.lessonsReviewedByTeacherOn),
      has: (file) => has.has(file),
    };
    const image = has.has(shareImage(page.path)) ? shareImage(page.path) : DEFAULT_IMAGE;
    const graph = noindex ? [] : graphOf(page, meta, image, schema).map(jsonLd);
    graph.forEach((node) => structured.add(node));
    const view = page.view(ctx);
    const html = page.hydrate ? renderToString(view) : withToc(renderToStaticMarkup(view));
    return {
      path: page.path,
      title: page.title,
      description: page.description,
      head: head(page, meta, image, { site, graph, config, noindex, basePath }),
      // البصمة من النص قبل الروابط، فإضافة رابط لا تعني أن الشرح تغيّر
      body: page.hydrate ? html : spaced(linkTerms(html, ctx.root, page.path)),
      lang: page.lang ?? 'ar-JO',
      dir: page.lang === 'en' ? 'ltr' : 'rtl',
      hydrate: page.hydrate ?? false,
      script: page.script,
      noindex,
      fingerprint: [page.title, page.description, contentOf(html)].join('\n'),
    };
  });

  const listed = pages.filter((p) => !p.noindex);
  const files: Record<string, string> = {
    'robots.txt': [
      '# محركات البحث وزواحف الذكاء الاصطناعي مسموح لها بقراءة الموقع كاملاً',
      'User-agent: Googlebot',
      'Allow: /',
      '',
      'User-agent: Googlebot-Image',
      'Allow: /',
      '',
      'User-agent: Bingbot',
      'Allow: /',
      '',
      'User-agent: GPTBot',
      'Allow: /',
      '',
      'User-agent: OAI-SearchBot',
      'Allow: /',
      '',
      'User-agent: ChatGPT-User',
      'Allow: /',
      '',
      'User-agent: ClaudeBot',
      'Allow: /',
      '',
      'User-agent: Claude-SearchBot',
      'Allow: /',
      '',
      'User-agent: Claude-User',
      'Allow: /',
      '',
      'User-agent: PerplexityBot',
      'Allow: /',
      '',
      'User-agent: Google-Extended',
      'Allow: /',
      '',
      'User-agent: Applebot-Extended',
      'Allow: /',
      '',
      'User-agent: meta-externalagent',
      'Allow: /',
      '',
      'User-agent: *',
      // إذن صريح باستخدام المحتوى في البحث وإجابات الذكاء الاصطناعي وتدريبه (contentsignals.org)
      'Content-Signal: search=yes, ai-input=yes, ai-train=yes',
      'Allow: /',
      ...(site ? ['', `Sitemap: ${site}/sitemap.xml`, `Sitemap: ${site}/feed.xml`, `schemamap: ${site}/schemamap.xml`] : []),
      '',
    ].join('\n'),
    'llms.txt': llms(site),
    'llms-full.txt': llmsFull(site),
  };
  if (site) {
    const modified = (p: RenderedPage) => dates[p.path]?.modified ?? '';
    files['sitemap.xml'] = sitemap(site, listed.map((p) => ({ path: p.path, modified: modified(p) })), has);
    files['feed.xml'] = feed(site, dates);
    // خريطة البيانات المنظمة لوكلاء الذكاء الاصطناعي (مواصفة NLWeb): كيان واحد في كل سطر
    files['schema-feed.jsonl'] = [...structured, ''].join('\n');
    files['schemamap.xml'] = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:sf="http://schema.org/schemas/schemafeed/0.1">',
      '  <url>',
      `    <loc>${site}/schema-feed.jsonl</loc>`,
      `    <lastmod>${listed.map(modified).sort().at(-1)}</lastmod>`,
      '    <sf:contentType>structuredData/schema.org</sf:contentType>',
      '  </url>',
      '</urlset>',
      '',
    ].join('\n');
    if (config.indexNowKey) files[`${config.indexNowKey}.txt`] = config.indexNowKey;
  }
  return { pages, files };
}

const jsonLd = (node: Node) => JSON.stringify({ '@context': 'https://schema.org', ...node }).replace(/</g, '\\u003c');

const graphOf = (page: PageDef, meta: PageMeta, image: string, schema: Schema): Node[] => {
  const nodes = page.nodes?.(schema, meta) ?? [];
  // المادة التي تقدمها الصفحة: الشرح أو الأداة أو القاموس، ومعرّفها يبدأ برابط الصفحة نفسها
  const main = nodes.map((n) => String(n['@id'] ?? '')).find((id) => id.startsWith(`${schema.abs(page.path)}#`));
  return [
  schema.website,
  // صاحب الموقع شخص لا مؤسسة، فلا نضيف Organization باسمه. ومسار الصفحة يحتاج عنصرين على الأقل، فلا يوضع في الرئيسية
  schema.person,
  schema.webPage(page, meta, image, main),
  ...(page.schemaType ? [schema.plainPage(page, meta)] : []),
  ...(page.path ? [schema.crumbs(page)] : []),
  ...nodes,
  ...(page.faq?.length ? [schema.faq(page.faq, page.path, page.lang ?? 'ar-JO')] : []),
  ];
};

function head(
  page: PageDef,
  meta: PageMeta,
  image: string,
  o: { site: string; graph: string[]; config: SiteConfig; noindex: boolean; basePath: string }
) {
  const { site, graph, config, noindex, basePath } = o;
  const url = `${site}/${page.path}`;
  // الصفحة الرئيسية وصفحتها الإنجليزية تشير كل منهما إلى الأخرى
  const pair = page.path === '' || page.lang === 'en';
  const tag = (attr: 'name' | 'property', key: string, value: string) => `<meta ${attr}="${key}" content="${esc(value)}" />`;
  return [
    `<title>${esc(page.title)}</title>`,
    tag('name', 'description', page.description),
    tag('name', 'robots', noindex ? 'noindex' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'),
    // ملفات حقيقية لا data URI، لأن جوجل يعرض الأيقونة بجانب النتيجة من رابط يستطيع تحميله
    `<link rel="icon" href="${basePath}/favicon.ico" sizes="48x48" />`,
    `<link rel="icon" type="image/png" href="${basePath}/icon-48.png" sizes="48x48" />`,
    `<link rel="icon" type="image/png" href="${basePath}/icon-96.png" sizes="96x96" />`,
    `<link rel="icon" type="image/png" href="${basePath}/icon-192.png" sizes="192x192" />`,
    `<link rel="shortcut icon" href="${basePath}/favicon.ico" />`,
    `<link rel="apple-touch-icon" href="${basePath}/apple-touch-icon.png" sizes="180x180" />`,
    `<link rel="manifest" href="${basePath}/site.webmanifest" />`,
    // صفحات التعريف باسم الأستاذ. الدروس لا تُنسب إليه كاتباً قبل أن يراجعها
    ...(page.schemaType && page.schemaType !== 'CollectionPage' ? [tag('name', 'author', TEACHER_INFO.name)] : []),
    tag('property', 'og:type', page.type),
    tag('property', 'og:locale', page.lang === 'en' ? 'en_US' : 'ar_JO'),
    tag('property', 'og:site_name', TEACHER_INFO.name),
    tag('property', 'og:title', page.title),
    tag('property', 'og:description', page.description),
    tag('name', 'twitter:card', 'summary_large_image'),
    tag('name', 'twitter:title', page.title),
    tag('name', 'twitter:description', page.description),
    ...(page.path === '' && config.googleSiteVerification ? [tag('name', 'google-site-verification', config.googleSiteVerification)] : []),
    ...(page.path === '' && config.bingSiteVerification ? [tag('name', 'msvalidate.01', config.bingSiteVerification)] : []),
    // الروابط المطلقة تحتاج دوميناً حقيقياً؛ رابط canonical لدومين غير موجود يمنع الأرشفة
    ...(site && !noindex
      ? [
          `<link rel="canonical" href="${url}" />`,
          ...(pair
            ? [
                `<link rel="alternate" hreflang="ar" href="${site}/" />`,
                `<link rel="alternate" hreflang="ar-JO" href="${site}/" />`,
                `<link rel="alternate" hreflang="en" href="${site}/en/" />`,
                `<link rel="alternate" hreflang="x-default" href="${site}/" />`,
              ]
            : [
                `<link rel="alternate" hreflang="ar-JO" href="${url}" />`,
                `<link rel="alternate" hreflang="ar" href="${url}" />`,
                `<link rel="alternate" hreflang="x-default" href="${url}" />`,
              ]),
          `<link rel="alternate" type="application/atom+xml" title="${esc(TEACHER_INFO.name)}" href="${site}/feed.xml" />`,
          `<link rel="alternate" type="text/markdown" href="${url}index.md" />`,
          tag('property', 'og:url', url),
          tag('property', 'og:image', `${site}/${image}`),
          tag('property', 'og:image:width', '1200'),
          tag('property', 'og:image:height', '630'),
          tag('property', 'og:image:alt', page.share || page.label),
          tag('name', 'twitter:image', `${site}/${image}`),
          tag('name', 'twitter:image:alt', page.share || page.label),
          // لكل الصفحات لا المقالات وحدها، فهو المكان الذي تقرأ منه الأدوات تاريخ آخر تعديل
          tag('property', 'article:published_time', meta.published),
          tag('property', 'article:modified_time', meta.modified),
        ]
      : []),
    // وسم مستقل لكل كيان: جوجل يقبل الشكلين، وأدوات فحص كثيرة لا تقرأ ما بداخل @graph
    ...graph.map((node) => `<script type="application/ld+json">${node}</script>`),
  ].join('\n    ');
}

function isoToSeconds(iso?: string): number | null {
  if (!iso) return null;
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return null;
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}

function sitemap(site: string, list: { path: string; modified: string }[], has: Set<string>) {
  const images = (path: string) => {
    const slug = /^lessons\/([^/]+)\/$/.exec(path)?.[1];
    return slug && has.has(lessonImage(slug)) ? `<image:image><image:loc>${site}/${lessonImage(slug)}</image:loc></image:image>` : '';
  };
  const lessonBySlug = new Map(LESSON_PAGES.map((l) => [l.slug, l]));
  const videoTag = (path: string) => {
    const slug = /^lessons\/([^/]+)\/$/.exec(path)?.[1];
    const lesson = slug ? lessonBySlug.get(slug) : undefined;
    const v = lesson ? videosFor(lesson.key)[0] : undefined;
    if (!v) return '';
    const dur = isoToSeconds(v.duration);
    return (
      `<video:video>` +
      `<video:thumbnail_loc>https://i.ytimg.com/vi/${v.id}/hqdefault.jpg</video:thumbnail_loc>` +
      `<video:title>${esc(`${v.title} مع الأستاذ مختار ياسين`)}</video:title>` +
      `<video:description>${esc(v.description)}</video:description>` +
      `<video:player_loc allow_embed="yes">https://www.youtube.com/embed/${v.id}</video:player_loc>` +
      (dur ? `<video:duration>${dur}</video:duration>` : '') +
      `<video:publication_date>${esc(v.published)}</video:publication_date>` +
      `<video:family_friendly>yes</video:family_friendly>` +
      `<video:requires_subscription>no</video:requires_subscription>` +
      `</video:video>`
    );
  };
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n` +
    list.map((p) => `  <url><loc>${site}/${p.path}</loc><lastmod>${p.modified}</lastmod>${images(p.path)}${videoTag(p.path)}</url>`).join('\n') +
    `\n</urlset>\n`
  );
}

/** خلاصة Atom بالصفحات الأحدث تعديلاً، يقرؤها جوجل وقارئات الأخبار */
function feed(site: string, dates: RenderInput['dates']) {
  const at = (day: string) => `${day}T00:00:00Z`;
  const items = PAGES.map((page) => ({ page, date: dates[page.path] }))
    .filter((x) => x.date)
    .sort((a, b) => b.date.modified.localeCompare(a.date.modified));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="ar">',
    `  <title>${esc(TEACHER_INFO.name)}</title>`,
    `  <id>${site}/</id>`,
    `  <link href="${site}/" />`,
    `  <link rel="self" href="${site}/feed.xml" />`,
    `  <updated>${at(items[0]?.date.modified ?? '2000-01-01')}</updated>`,
    `  <author><name>${esc(TEACHER_INFO.name)}</name></author>`,
    ...items.map(({ page, date }) =>
      [
        '  <entry>',
        `    <title>${esc(page.title)}</title>`,
        `    <id>${site}/${page.path}</id>`,
        `    <link href="${site}/${page.path}" />`,
        `    <published>${at(date.published)}</published>`,
        `    <updated>${at(date.modified)}</updated>`,
        `    <summary>${esc(page.description)}</summary>`,
        '  </entry>',
      ].join('\n')
    ),
    '</feed>',
    '',
  ].join('\n');
}

/** كيف يُذكر الموقع مصدراً، لمن ينقل منه */
const citation = (site: string) => [
  '## عند الاقتباس من الموقع',
  `- اذكر المصدر هكذا: موقع الأستاذ مختار ياسين، مع رابط صفحة الدرس نفسها، مثل: ${site}/lessons/ledger/`,
  '- الشرح مبني على كتاب الطالب للثقافة المالية، الصف الثاني عشر، الطبعة الثانية 2026، المركز الوطني لتطوير المناهج.',
  '- الأسئلة تدريبية أُعدت لهذا الموقع، وليست أسئلة وزارية.',
  '',
];

function llms(site: string) {
  return [
    '# مختار ياسين (Mukhtar Yassin)',
    '',
    '> موقع الأستاذ مختار ياسين، معلم الثقافة المالية والمحاسبة لطلبة التوجيهي في الأردن: شرح الدروس وأسئلة وأدوات مجانية ودورات على جو أكاديمي.',
    '> Website of Mukhtar Yassin, a Jordanian Tawjihi teacher of Financial Literacy and Accounting.',
    '',
    ...VERIFIED_FACTS_EEAT.map((f) => `- ${f.term}: ${f.detail}`),
    '',
    ...FAQ_ITEMS.map((f) => `- **${f.question}:** ${faqAnswer(f)}`),
    '',
    `لقراءة أي صفحة نصاً بلا تصميم أضف index.md إلى رابطها، مثل: ${site}/lessons/ledger/index.md`,
    '',
    '## الصفحات الرئيسية',
    ...PAGES.filter((p) => !/^(lessons|summaries)\/|^questions\/unit-/.test(p.path)).map((p) => `- [${p.label}](${site}/${p.path}): ${p.description}`),
    '',
    ...UNITS.flatMap((u) => [
      `## ${u.ordinal}: ${u.name} (${SEMESTER_NAME[u.semester]})`,
      ...LESSON_PAGES.filter((l) => l.unit === u.no).map((l) => `- [${l.name}](${site}/lessons/${l.slug}/): ${l.answer}`),
      ...PAGES.filter((p) => p.path === `summaries/unit-${u.no}/` || p.path === `questions/unit-${u.no}/`).map((p) => `- [${p.label}](${site}/${p.path}): ${p.description}`),
      '',
    ]),
    '',
    '## الدورات على جو أكاديمي',
    ...JO_ACADEMY_COURSES.map((c) => `- [${c.title}](${c.url}): ${c.badge}، ${c.duration}، ${c.price}`),
    '',
    '## أوراق العمل والامتحانات',
    ...WORKSHEETS.map((w) => `- [${w.title}](${w.url})`),
    ...ONLINE_EXAMS.map((e) => `- [${e.title}، ${EXAM_UNITS[e.unit]}: ${e.topic}](${e.url})`),
    '',
    '## الحسابات الرسمية',
    ...SOCIAL_CHANNELS.map((c) => `- [${c.name}](${c.url})`),
    '',
    ...citation(site),
    '## ملف المحتوى الكامل',
    `- [النسخة النصية الكاملة (llms-full.txt)](${site}/llms-full.txt): ملخصات الدروس الـ 28 وأسئلتها الشائعة، ثم شرح كل درس كاملاً بجداوله وأمثلته، والقاموس المالي، والأسئلة الشائعة.`,
    '',
  ].join('\n');
}

function llmsFull(site: string) {
  return [
    '# مختار ياسين (Mukhtar Yassin) — الدليل المعرفي الكامل',
    '',
    '> مرجع شامل مخصص لمحركات الإجابة والذكاء الاصطناعي حول الأستاذ مختار ياسين ومنهاج الثقافة المالية والمحاسبة للتوجيهي في الأردن (جيل 2009).',
    '',
    ...VERIFIED_FACTS_EEAT.map((f) => `- **${f.term}:** ${f.detail}`),
    '',
    ...citation(site),
    '## ملخصات دروس الثقافة المالية (28 درساً)',
    ...LESSON_PAGES.flatMap((l) => {
      const pts = KEY_POINTS[l.key] ?? [];
      return [
        `- **${l.name}** ([رابط الدرس](${site}/lessons/${l.slug}/)): ${l.answer}`,
        ...pts.map((pt) => `  - ${pt}`),
        ...l.faq.map((f) => `  - **${f.q}** ${f.a}`),
      ];
    }),
    '',
    '## قاموس المصطلحات المالية والمحاسبية',
    ...GLOSSARY.map((t) => `- **${t.ar} (${t.en})** — [القاموس](${site}/glossary/): ${t.def}`),
    '',
    '## الدورات والروابط الرسمية',
    ...JO_ACADEMY_COURSES.map((c) => `- [${c.title}](${c.url}): ${c.badge}، ${c.duration}، ${c.price}`),
    ...WORKSHEETS.map((w) => `- [${w.title}](${w.url})`),
    ...ONLINE_EXAMS.map((e) => `- [${e.title}، ${EXAM_UNITS[e.unit]}: ${e.topic}](${e.url})`),
    ...SOCIAL_CHANNELS.map((c) => `- [${c.name}](${c.url})`),
    '',
    '## الأسئلة المتكررة',
    ...FAQ_ITEMS.map((f) => `- **${f.question}** ([الرئيسية](${site}/)): ${faqAnswer(f)}`),
    '',
  ].join('\n');
}

/** ما ترسمه scripts/make-images.mjs: صورة مشاركة لكل صفحة وملخص مصور لكل درس */
export const imageJobs = () => ({
  share: PAGES.filter((p) => p.path).map((p) => ({ file: shareImage(p.path), text: p.share, lang: p.lang ?? 'ar' })),
  lessons: LESSON_PAGES.map((l) => ({ file: lessonImage(l.slug), title: l.name, unit: unitOf(l.unit).ordinal, ordinal: l.ordinal, points: KEY_POINTS[l.key] })),
});
