import { LESSON_INDEX } from '../lessonIndex';
import type { LessonContent, LessonPage } from './types';
import { UNIT1 } from './unit1';
import { UNIT2 } from './unit2';
import { UNIT3 } from './unit3';

export type { LessonPage, QA } from './types';

const CONTENT: Record<string, LessonContent> = { ...UNIT1, ...UNIT2, ...UNIT3 };

export const LESSON_PAGES: LessonPage[] = LESSON_INDEX.map((meta) => {
  const content = CONTENT[meta.slug];
  if (!content) throw new Error(`لا يوجد محتوى للدرس: ${meta.slug}`);
  return { ...meta, ...content };
});
