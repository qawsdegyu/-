import data from '../../data/daily.json';
import { LESSON_INDEX, type LessonMeta } from './lessonIndex';
import { QUESTIONS, type Question } from './questions';

/** عدد الأيام الظاهرة في الصفحة، ومنها اليوم نفسه */
const SHOWN = 15;

export interface DailyQuestion {
  /** بصيغة 2026-12-30 */
  date: string;
  question: Question;
  lesson: LessonMeta;
}

/** الأحدث أولاً. يضيف automation/daily.mjs سؤال كل يوم إلى data/daily.json */
export const DAILY: DailyQuestion[] = (data.days as { date: string; id: string }[])
  .slice(-SHOWN)
  .reverse()
  .map(({ date, id }) => {
    const question = QUESTIONS.find((q) => q.id === id)!;
    return { date, question, lesson: LESSON_INDEX.find((l) => l.key === question.lesson)! };
  });

/** بطاقة السؤال الجاهزة للمشاركة */
export const dailyImage = (date: string) => `images/daily/${date}.jpg`;
