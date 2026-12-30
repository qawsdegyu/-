import { LESSON_INDEX } from '../seo/lessonIndex.ts';
import { QUESTIONS, type Question } from '../seo/questions.ts';

/** رابط يحمل أسئلة الامتحان ونتيجة صاحبه، فيحل الصديق الأسئلة نفسها بلا تسجيل ولا خادم */
export interface Challenge {
  questions: Question[];
  score: number;
}

/** كل سؤال حرفان في الرابط: ترتيب الدرس، ثم رقم السؤال فيه */
const codeOf = (q: Question) =>
  LESSON_INDEX.findIndex((l) => l.key === q.lesson).toString(36) + Number(/\d+$/.exec(q.id)![0]).toString(36);
const BY_CODE = new Map(QUESTIONS.map((q) => [codeOf(q), q]));

export const challengeQuery = ({ questions, score }: Challenge) => `?c=${questions.map(codeOf).join('')}&s=${score}`;

/** أي رابط ناقص أو معدّل يُهمل، ويفتح الامتحان العادي */
export function readChallenge(search: string): Challenge | null {
  const params = new URLSearchParams(search);
  const codes = params.get('c')?.match(/..?/g) ?? [];
  const questions = codes.map((c) => BY_CODE.get(c)).filter((q) => q !== undefined);
  const score = /^\d\d?$/.test(params.get('s') ?? '') ? Number(params.get('s')) : NaN;
  const valid = codes.length > 0 && codes.length <= 30 && questions.length === codes.length && new Set(codes).size === codes.length;
  return valid && score <= questions.length ? { questions, score } : null;
}
