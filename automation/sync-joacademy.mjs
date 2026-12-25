// يحدّث أسعار الدورات ومددها وعدد المتابعين من صفحات الأستاذ العامة على جو أكاديمي.
// أي رقم مفقود أو غير منطقي يُهمل ويبقى الرقم السابق.
import { get, pool, readJson, today, writeJson } from './lib.mjs';

export function parseCourse(html) {
  const course = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        return null;
      }
    })
    .find((node) => node?.['@type'] === 'Course');
  if (!course) return null;
  const offer = [course.offers].flat()[0];
  const price = offer?.price === undefined || offer.price === '' ? undefined : Number(offer.price);
  const duration = /مدة الدورة:(?:<!--.*?-->|\s)*<bdi[^>]*>(\d+:\d\d):\d\d<\/bdi>/.exec(html)?.[1];
  return { price, duration };
}

export function parseTeacher(html) {
  const followers = /"@type":"FollowAction"\},"userInteractionCount":(\d+)/.exec(html)?.[1];
  const courses = />(\d+)<\/strong><span[^>]*>دورة متاحة</.exec(html)?.[1];
  return { followers: followers && Number(followers), coursesCount: courses && Number(courses) };
}

const minutes = (clock) => clock.split(':').reduce((h, m) => Number(h) * 60 + Number(m), 0);

/** يدمج ما قُرئ مع البيانات السابقة، ويرجع قائمة بما تغيّر */
export function merge(old, teacher, courses) {
  const next = structuredClone(old);
  const changes = [];
  // قراءة أقل من نصف العدد السابق تعني غالباً أن شكل الصفحة تغيّر
  if (teacher?.followers >= old.followers / 2) next.followers = teacher.followers;
  if (teacher?.coursesCount > 0 && teacher.coursesCount !== old.coursesCount) {
    changes.push(`عدد الدورات في صفحة الأستاذ صار ${teacher.coursesCount} بعد أن كان ${old.coursesCount}`);
    next.coursesCount = teacher.coursesCount;
  }
  for (const [id, read] of Object.entries(courses)) {
    const course = next.courses[id];
    if (!read || !course) continue;
    if (course.price !== undefined && read.price >= 0 && read.price <= 300 && read.price !== course.price) {
      changes.push(`سعر ${id} صار ${read.price} بعد أن كان ${course.price}`);
      course.price = read.price;
    }
    if (read.duration && minutes(read.duration) >= minutes(course.duration) / 2 && read.duration !== course.duration) {
      changes.push(`مدة ${id} صارت ${read.duration} بعد أن كانت ${course.duration}`);
      course.duration = read.duration;
    }
  }
  return { next, changes };
}

export async function syncJoAcademy() {
  const old = await readJson('data/joacademy.json');
  const page = async (url) => {
    const res = await get(url);
    return res.ok ? res.text() : null;
  };
  const teacherHtml = await page(old.teacherUrl);
  const ids = Object.keys(old.courses);
  const read = await pool(ids, 2, async (id) => {
    const html = await page(old.courses[id].url).catch(() => null);
    return html && parseCourse(html);
  });
  const failed = ids.filter((_, i) => !read[i]);
  if (!teacherHtml && failed.length === ids.length) throw new Error('لم تفتح صفحات جو أكاديمي');

  const { next, changes } = merge(old, teacherHtml && parseTeacher(teacherHtml), Object.fromEntries(ids.map((id, i) => [id, read[i]])));
  if (JSON.stringify(next) !== JSON.stringify(old)) await writeJson('data/joacademy.json', { ...next, checkedOn: today() });
  return { changes, failed };
}

if (import.meta.main) console.log(await syncJoAcademy());
