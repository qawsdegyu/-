// يرسم صور المشاركة (1200×630) والملخصات المصورة للدروس (1080×1350) من نصوص الموقع، ويحفظها في public.
// يعمل يدوياً بعد npm run build: npm run images. وما بعد -- يحدد الصور المطلوبة: npm run images -- daily
import { readFile } from 'node:fs/promises';
import { baseStyle, drawImages, esc, inline } from './draw.mjs';

const jobs = JSON.parse(await readFile(new URL('../node_modules/.image-jobs.json', import.meta.url), 'utf8'));
const portrait = await inline('public/images/teacher-portrait.jpg', 'image/jpeg');
const base = await baseStyle();

const share = ({ file, text, lang }) => {
  const en = lang === 'en';
  return {
    file,
    width: 1200,
    height: 630,
    html: `<html lang="${lang}" dir="${en ? 'ltr' : 'rtl'}"><meta charset="utf-8"><style>${base}
body{display:flex}.t{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 64px}
h1{font-size:${text.length > 26 ? 66 : 80}px;line-height:1.3;text-wrap:balance}
p{font-size:34px;line-height:1.5;margin-top:26px;color:#e6c372}
.p{width:420px;height:630px;border-inline-start:6px solid #c99a3b;background:url(${portrait}) top center/cover}
</style><div class="t"><h1>${esc(text)}</h1><p>${en ? 'Financial Literacy and Accounting teacher, Jordan' : 'الأستاذ مختار ياسين، توجيهي الأردن'}</p></div><div class="p"></div></html>`,
  };
};

const lesson = ({ file, title, ordinal, unit, points }) => ({
  file,
  width: 1080,
  height: 1350,
  html: `<html lang="ar" dir="rtl"><meta charset="utf-8"><style>${base}
body{height:1350px;display:flex;flex-direction:column;padding:72px 72px 0}
.k{font-size:32px;color:#e6c372}h1{font-size:${title.length > 22 ? 66 : 84}px;line-height:1.3;margin:6px 0 34px}
ul{list-style:none;padding:0;flex:1;display:flex;flex-direction:column;justify-content:space-evenly}
li{font-size:${points.length > 6 ? 33 : points.length > 5 ? 36 : 40}px;line-height:1.6;padding-inline-start:30px;border-inline-start:6px solid #c99a3b}
footer{margin:34px -72px 0;padding:26px 72px;background:#c99a3b;color:#050912;display:flex;justify-content:space-between;font-size:32px}
</style><div class="k">الثقافة المالية، ${esc(unit)}، ${esc(ordinal)}</div><h1>${esc(title)}</h1>
<ul>${points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
<footer><span>الأستاذ مختار ياسين</span><bdi>@mukhtar_yassen</bdi></footer></html>`,
});

const only = process.argv.slice(2);
const all = [...jobs.share.map(share), ...jobs.lessons.map(lesson)];
const wanted = only.length ? all.filter((j) => only.some((name) => j.file.includes(name))) : all;
for (const file of await drawImages(wanted)) console.warn(`⚠ النص أكبر من الصورة: ${file}`);
console.log(`رُسمت ${wanted.length} صورة.`);
