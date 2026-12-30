// يفحص الموقع المنشور كما يراه محرك البحث: الصفحات، canonical، robots، الخريطة، الروابط الخارجية والفيديوهات.
import { get, pool, readJson, siteConfig, today, unescapeHtml, writeJson } from './lib.mjs';

// مواقع ترفض الفحص الآلي، فلا معنى لفحص روابطها
const SKIP = /(^|\.)(facebook|instagram|tiktok|x|twitter|whatsapp|wa|snapchat|t)\.(com|me)$/;

/** أخطاء SEO في صفحة واحدة */
export function inspectPage(url, status, headers, html) {
  if (status !== 200) return [`الصفحة ترجع ${status}`];
  const problems = [];
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  if (canonical !== url) problems.push(`canonical يشير إلى ${canonical ?? 'لا شيء'}`);
  if (/<meta name="robots" content="[^"]*noindex/.test(html) || /noindex/i.test(headers.get('x-robots-tag') ?? '')) {
    problems.push('الصفحة ممنوعة من الأرشفة (noindex)');
  }
  if (!/<title>[^<]{10,}<\/title>/.test(html)) problems.push('العنوان مفقود');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  try {
    if (!blocks.length || !blocks.every((b) => JSON.parse(b)['@type'])) throw new Error();
  } catch {
    problems.push('البيانات المنظمة مفقودة أو تالفة');
  }
  return problems;
}

/** هل يمنع robots.txt كل الزواحف من الموقع كله؟ */
export const blocksAll = (robots) => /^\s*disallow:\s*\/\s*$/im.test(robots);

export async function monitor({ external = true, site: given, key: givenKey } = {}) {
  const config = given ? { siteUrl: given, indexNowKey: givenKey } : await siteConfig();
  const site = config.siteUrl;
  if (!site) return { skipped: 'لم يُحدد رابط الموقع' };
  const problems = [];
  const unknown = [];
  const text = async (path) => {
    const res = await get(`${site}/${path}`);
    if (!res.ok) problems.push(`${path} يرجع ${res.status}`);
    return res.ok ? res.text() : '';
  };

  const [robots, sitemap, key] = await Promise.all([text('robots.txt'), text('sitemap.xml'), text(`${config.indexNowKey}.txt`)]);
  if (blocksAll(robots)) problems.push('robots.txt يمنع محركات البحث من الموقع كله');
  if (key && key.trim() !== config.indexNowKey) problems.push('ملف مفتاح IndexNow لا يطابق المفتاح');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (sitemap && !urls.length) problems.push('sitemap.xml فارغ');

  const missing = await get(`${site}/no-such-page-check/`);
  await missing.body?.cancel();
  if (missing.status !== 404) problems.push(`الصفحة غير الموجودة ترجع ${missing.status} بدل 404`);

  const links = new Set();
  const videos = new Set();
  const times = await pool(urls, 5, async (url) => {
    const started = performance.now();
    try {
      const res = await get(url, { redirect: 'manual' });
      const html = await res.text();
      const ms = performance.now() - started;
      problems.push(...inspectPage(url, res.status, res.headers, html).map((p) => `${decodeURI(url)}: ${p}`));
      for (const [, href] of html.matchAll(/<a [^>]*href="(https?:[^"]+)"/g)) {
        const link = new URL(unescapeHtml(href));
        const video = /(?:^|\.)youtube\.com$/.test(link.hostname) && link.searchParams.get('v');
        if (video) videos.add(video);
        else if (link.origin !== new URL(site).origin && !SKIP.test(link.hostname) && !/youtube\.com$/.test(link.hostname)) links.add(link.href);
      }
      return ms;
    } catch (error) {
      problems.push(`${decodeURI(url)}: لا تفتح (${error.name})`);
      return null;
    }
  });

  if (external) {
    await pool([...links], 4, async (link) => {
      try {
        const res = await get(link, { tries: 2 });
        await res.body?.cancel();
        if (res.status === 404 || res.status === 410) problems.push(`رابط خارجي مكسور (${res.status}): ${decodeURI(link)}`);
        else if (!res.ok) unknown.push(`${decodeURI(link)} (${res.status})`);
      } catch {
        unknown.push(`${decodeURI(link)} (لم يرد)`);
      }
    });
    await pool([...videos], 4, async (id) => {
      try {
        const res = await get(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`, { tries: 2 });
        await res.body?.cancel();
        if ([400, 401, 403, 404].includes(res.status)) problems.push(`فيديو لم يعد متاحاً للعامة: ${id}`);
        else if (!res.ok) unknown.push(`فيديو ${id} (${res.status})`);
      } catch {
        unknown.push(`فيديو ${id} (لم يرد)`);
      }
    });
  }

  const ok = times.filter((t) => t !== null);
  return {
    date: today(),
    site,
    pages: urls.length,
    links: external ? links.size : 0,
    videos: external ? videos.size : 0,
    ms: ok.length ? Math.round(ok.reduce((a, b) => a + b, 0) / ok.length) : null,
    problems,
    unknown,
  };
}

/** يفحص ويحفظ النتيجة مع سجل مختصر لآخر 120 يوماً */
export async function monitorAndSave() {
  const last = await monitor();
  if (last.skipped) return last;
  const { history = [] } = await readJson('data/health.json', {});
  const row = { date: last.date, pages: last.pages, ms: last.ms, problems: last.problems.length };
  await writeJson('data/health.json', { last, history: [...history.filter((h) => h.date !== row.date), row].slice(-120) });
  return last;
}

if (import.meta.main) {
  const result = await monitorAndSave();
  console.log(result);
  if (result.problems?.length) process.exitCode = 1;
}
