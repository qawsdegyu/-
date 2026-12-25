import data from '../../data/videos.json';

export type VideoKind = 'foundation' | 'full' | 'summary' | 'worksheet' | 'review';

export interface Video {
  id: string;
  title: string;
  kind: VideoKind;
  /** مفاتيح الدروس التي يغطيها الفيديو */
  lessons: string[];
  published: string;
  /** بصيغة ISO 8601 كما ينشرها يوتيوب، مثل PT12M18S */
  duration?: string;
  description: string;
}

/** يحدّث automation/sync-youtube.mjs هذا الملف تلقائياً من قناة الأستاذ */
export const VIDEOS = data.videos as Video[];
export const CHANNEL_URL = data.channel.url;

export const KIND_LABEL: Record<VideoKind, string> = {
  foundation: 'تأسيس',
  full: 'شرح كامل',
  summary: 'ملخص',
  worksheet: 'حل ورقة عمل',
  review: 'مراجعة',
};

const ORDER: VideoKind[] = ['summary', 'full', 'worksheet', 'review', 'foundation'];

/** فيديوهات الدرس: الخاص بالدرس وحده أولاً، ثم الملخص قبل الشرح الكامل */
export const videosFor = (lessonKey: string) =>
  VIDEOS.filter((v) => v.lessons.includes(lessonKey)).sort(
    (a, b) => a.lessons.length - b.lessons.length || ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)
  );

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** PT1H2M3S ← 1:02:03 */
export function clock(iso: string) {
  const [, h = '0', m = '0', s = '0'] = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso) ?? [];
  const two = (n: string) => n.padStart(2, '0');
  return Number(h) ? `${h}:${two(m)}:${two(s)}` : `${Number(m)}:${two(s)}`;
}
