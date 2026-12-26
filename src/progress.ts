/** تقدم الطالب محفوظ في متصفحه فقط، ولا يُرسل إلى أي مكان */
const KEY = 'mukhtar_lessons_v1';

export interface Progress {
  done: string[];
  /** آخر درس فتحه */
  last: string;
}

export function readProgress(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Progress>;
    return { done: Array.isArray(p.done) ? p.done : [], last: typeof p.last === 'string' ? p.last : '' };
  } catch {
    return { done: [], last: '' };
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // التخزين غير متاح: يعمل الموقع بلا حفظ
  }
}
