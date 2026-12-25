import { LESSON_INDEX } from '../lessonIndex';
import type { LessonContent, LessonPage } from './types';
import { UNIT1 } from './unit1';
import { UNIT2 } from './unit2';
import { UNIT3 } from './unit3';
import { UNIT4 } from './unit4';
import { UNIT5 } from './unit5';
import { UNIT6 } from './unit6';
import { UNIT7 } from './unit7';

export type { LessonPage, QA } from './types';

const CONTENT: Record<string, LessonContent> = { ...UNIT1, ...UNIT2, ...UNIT3, ...UNIT4, ...UNIT5, ...UNIT6, ...UNIT7 };

export const LESSON_PAGES: LessonPage[] = LESSON_INDEX.map((meta) => {
  const content = CONTENT[meta.slug];
  if (!content) throw new Error(`لا يوجد محتوى للدرس: ${meta.slug}`);
  return { ...meta, ...content };
});
