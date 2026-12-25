import type { ReactNode } from 'react';
import type { LessonMeta } from '../lessonIndex';

export interface QA {
  q: string;
  a: string;
}

export interface LessonPage extends LessonMeta {
  title: string;
  description: string;
  h1: string;
  /** إجابة مباشرة تظهر أول الصفحة */
  answer: string;
  body: ReactNode;
  mistakes: string[];
  quiz: QA[];
  faq: QA[];
  /** مراجع رسمية تظهر آخر الصفحة، إضافة إلى كتاب الطالب */
  sources?: { label: string; url: string }[];
}

export type LessonContent = Omit<LessonPage, keyof LessonMeta>;
