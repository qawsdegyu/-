// يكتب «نصوص-الحسابات.md»: نصوص جاهزة للصق في يوتيوب وإنستغرام وغيرهما، وفيها روابط صفحات الموقع.
// أعد تشغيله بعد النشر حتى تُكتب الروابط الحقيقية: npm run texts
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT, readJson, siteConfig } from '../automation/lib.mjs';
import { LESSON_INDEX } from '../src/seo/lessonIndex.ts';

const site = (await siteConfig()).siteUrl || 'https://ضع-رابط-الموقع';
const { videos } = await readJson('data/videos.json');
const { teacherUrl } = await readJson('data/joacademy.json');
const box = (text) => '```text\n' + text + '\n```\n';

const description = (v) => {
  const lessons = LESSON_INDEX.filter((l) => v.lessons.includes(l.key));
  const units = [...new Set(lessons.map((l) => l.unit))];
  return [
    `${v.description} الثقافة المالية، توجيهي الأردن، جيل 2009.`,
    '',
    ...(lessons.length
      ? lessons.map((l) => `شرح ${l.name} مكتوب مع أمثلة: ${site}/lessons/${l.slug}/`)
      : [`دليل المادة وكل الدروس: ${site}/financial-literacy/`]),
    ...units.map((u) => `أسئلة الوحدة مع الإجابات: ${site}/questions/unit-${u}/`),
    `دورات الأستاذ مختار ياسين على جو أكاديمي: ${teacherUrl}`,
  ].join('\n');
};

const text = `# نصوص الحسابات

الروابط بين الموقع وحسابات الأستاذ تساعد جوجل وأنظمة الذكاء الاصطناعي على فهم أنها كلها للشخص نفسه. استخدم الاسم بالصيغة نفسها في كل مكان: **الأستاذ مختار ياسين**.
${site.includes('ضع') ? '\n> الموقع غير منشور بعد. شغّل `npm run texts` بعد النشر حتى تظهر الروابط الحقيقية هنا.\n' : ''}
## وصف قناة يوتيوب

${box(`الأستاذ مختار ياسين، معلم الثقافة المالية والمحاسبة لطلبة التوجيهي في الأردن بخبرة 17 سنة.\nفي القناة: شرح الدروس، وملخصات، وحل أوراق العمل، ومراجعات لجيل 2009.\n\nالشرح المكتوب وبنك الأسئلة والامتحان التجريبي مجاناً: ${site}/\nالدورات الكاملة على جو أكاديمي: ${teacherUrl}`)}
أضف رابط الموقع أيضاً في خانة «الروابط» في إعدادات القناة.

## نبذة إنستغرام وتيك توك

${box(`الأستاذ مختار ياسين\nمعلم الثقافة المالية والمحاسبة، توجيهي الأردن\nشرح وأسئلة وامتحان تجريبي مجاناً على الموقع`)}
ضع في خانة الموقع: ${site}/

## نبذة فيسبوك

${box(`معلم الثقافة المالية والمحاسبة لطلبة التوجيهي في الأردن بخبرة 17 سنة، على جو أكاديمي وفي مدارس سكاي الوطنية وألفا الدولية والشوف الدولية. الدروس المكتوبة وبنك الأسئلة: ${site}/`)}
## رسالة إلى جو أكاديمي

${box(`مرحباً، أنا الأستاذ مختار ياسين. أرجو تحديث صفحتي على المنصة:\n1. الخبرة 17 سنة بدل 16.\n2. إضافة رابط موقعي الشخصي: ${site}/`)}
## رسالة إلى المدارس

${box(`مرحباً، أرجو ذكر اسمي ومادتي في صفحة الهيئة التدريسية على موقع المدرسة مع رابط موقعي:\nالأستاذ مختار ياسين، معلم الثقافة المالية والمحاسبة\n${site}/`)}
## Short English bio

${box(`Mukhtar Yassin teaches Financial Literacy and Accounting to Jordanian Tawjihi (Grade 12) students. He has 17 years of experience and teaches on Jo Academy and in three private schools. Free lessons and practice questions: ${site}/en/`)}
## وصف كل فيديو على يوتيوب

الصق النص في أول الوصف.

${videos.map((v) => `### ${v.title}\n\nhttps://www.youtube.com/watch?v=${v.id}\n\n${box(description(v))}`).join('\n')}`;

await writeFile(join(ROOT, 'نصوص-الحسابات.md'), text);
console.log(`كُتبت نصوص الحسابات و${videos.length} وصف فيديو.`);
