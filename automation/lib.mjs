// أدوات مشتركة لسكربتات التشغيل التلقائي. لا تحتاج أي حزمة خارجية.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

export { sleep };
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(join(ROOT, path), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== undefined) return fallback;
    throw error;
  }
}

/** يكتب في ملف مؤقت ثم يستبدل الأصلي، فلا يتلف الملف إذا انقطع التشغيل */
export async function writeJson(path, data) {
  const target = join(ROOT, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(`${target}.tmp`, JSON.stringify(data, null, 2) + '\n');
  await rename(`${target}.tmp`, target);
}

export async function siteConfig() {
  const config = await readJson('site.config.json');
  return { ...config, siteUrl: (process.env.SITE_URL || config.siteUrl).replace(/\/+$/, '') };
}

/** fetch بمهلة، ويعيد المحاولة عند انقطاع الشبكة أو انشغال الخادم */
export async function get(url, { tries = 3, timeout = 20_000, wait = 1500, ...init } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeout) });
      if (attempt >= tries || (res.status !== 429 && res.status < 500)) return res;
      await res.body?.cancel();
    } catch (error) {
      if (attempt >= tries) throw error;
    }
    await sleep(wait * 2 ** (attempt - 1));
  }
}

/** ينفذ fn على العناصر كلها، بعدد محدود في الوقت نفسه */
export async function pool(items, size, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i]);
      }
    })
  );
  return results;
}

export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Amman' }).format(new Date());

export const unescapeHtml = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
