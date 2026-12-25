// يقرأ أداء الموقع من Google Search Console: الكلمات والترتيب وحالة أرشفة كل صفحة، ويقترح أين نحسّن.
// اختياري: يعمل عند وجود مفتاح حساب خدمة في GSC_SERVICE_ACCOUNT أو في الملف secrets/google.json.
import { createSign } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT, get, pool, siteConfig, today, writeJson } from './lib.mjs';

const KEY_FILE = join(ROOT, 'secrets', 'google.json');
const API = 'https://www.googleapis.com/webmasters/v3/sites';

async function accessToken(account) {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${part({ alg: 'RS256', typ: 'JWT' })}.${part({
    iss: account.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(account.private_key, 'base64url');
  const res = await get('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${signature}` }),
  });
  if (!res.ok) throw new Error(`رفض جوجل مفتاح حساب الخدمة (${res.status})`);
  return (await res.json()).access_token;
}

const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

/** أين يكون التحسين أجدى؟ كلمات قريبة من المراكز الأولى، وكلمات تظهر ولا تُنقر */
export function opportunities(rows) {
  const near = rows
    .filter((r) => r.position > 3 && r.position <= 20 && r.impressions >= 10)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10)
    .map((r) => ({ ...r, advice: 'قريبة من المراكز الأولى: وسّع الجواب عنها في الصفحة واربطها من الدروس القريبة.' }));
  const unclicked = rows
    .filter((r) => r.position <= 3 && r.impressions >= 50 && r.clicks / r.impressions < 0.05)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 5)
    .map((r) => ({ ...r, advice: 'تظهر في الأعلى ولا تُنقر: اجعل عنوان الصفحة ووصفها أوضح.' }));
  return [...near, ...unclicked];
}

export async function rankings() {
  const { siteUrl: site, searchConsoleProperty } = await siteConfig();
  if (!site) return { skipped: 'لم يُحدد رابط الموقع' };
  const raw = process.env.GSC_SERVICE_ACCOUNT || (existsSync(KEY_FILE) && (await readFile(KEY_FILE, 'utf8')));
  if (!raw) return { skipped: 'لم يُربط Search Console بعد' };

  const headers = { authorization: `Bearer ${await accessToken(JSON.parse(raw))}`, 'content-type': 'application/json' };
  const property = searchConsoleProperty || `${site}/`;
  const base = `${API}/${encodeURIComponent(property)}`;
  const query = async (from, to, dimensions, rowLimit) => {
    const res = await get(`${base}/searchAnalytics/query`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ startDate: daysAgo(from), endDate: daysAgo(to), dimensions, rowLimit }),
    });
    if (!res.ok) throw new Error(`Search Console يرجع ${res.status}: تأكد أن حساب الخدمة مضاف إلى الموقع`);
    return ((await res.json()).rows ?? []).map(({ keys = [], clicks, impressions, position }) => ({ keys, clicks, impressions, position }));
  };

  // بيانات Search Console تتأخر نحو ثلاثة أيام
  const [now, before, queries, sitemap] = await Promise.all([
    query(30, 3, [], 1),
    query(58, 31, [], 1),
    query(30, 3, ['query', 'page'], 500),
    get(`${base}/sitemaps/${encodeURIComponent(`${site}/sitemap.xml`)}`, { method: 'PUT', headers }),
  ]);
  await sitemap.body?.cancel();

  const locs = [...(await (await get(`${site}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const index = await pool(locs, 4, async (inspectionUrl) => {
    const res = await get('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
      method: 'POST',
      headers,
      body: JSON.stringify({ inspectionUrl, siteUrl: property, languageCode: 'ar' }),
    });
    const status = res.ok ? (await res.json()).inspectionResult?.indexStatusResult : null;
    return { url: inspectionUrl, indexed: status ? status.verdict === 'PASS' : null, state: status?.coverageState ?? `تعذر الفحص (${res.status})` };
  });

  const rows = queries.map(({ keys: [q, page], ...r }) => ({ query: q, page, ...r }));
  const result = {
    date: today(),
    total: now[0] ?? { clicks: 0, impressions: 0, position: null },
    previous: before[0] ?? { clicks: 0, impressions: 0, position: null },
    top: rows.slice(0, 25),
    opportunities: opportunities(rows),
    index,
    sitemapSubmitted: sitemap.ok,
  };
  await writeJson('reports/rankings.json', result);
  return result;
}

if (import.meta.main) console.dir(await rankings(), { depth: 4 });
