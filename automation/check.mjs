// فحص خفيف كل ساعة: هل بدأ يوم جديد بلا سؤال، أو نزل فيديو شرح جديد على القناة؟
// إذا وجد جديداً يبدأ التشغيل الكامل، وإلا ينتهي خلال ثوانٍ. لا يحتاج npm ci.
import { appendFile } from 'node:fs/promises';
import { isPublished } from './daily.mjs';
import { readJson, today } from './lib.mjs';
import { readChannel } from './sync-youtube.mjs';

/** سبب التشغيل الكامل، أو نص فارغ إذا لم يتغير شيء */
export async function whatsNew({ days, videos, date = today(), channel = readChannel }) {
  if (!isPublished(days, date)) return 'سؤال يوم جديد';
  const { added } = await channel(videos);
  return added.length ? `فيديو جديد: ${added.map((v) => v.title).join('، ')}` : '';
}

if (import.meta.main) {
  let found = '';
  try {
    const [{ days }, videos] = await Promise.all([readJson('data/daily.json'), readJson('data/videos.json')]);
    found = await whatsNew({ days, videos });
  } catch (error) {
    // التشغيل الكامل يعيد المحاولة، ويذكر السبب في التقرير إذا استمر
    console.error(error.message);
  }
  console.log(found || 'لا جديد');
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `found=${found}\n`);
}
