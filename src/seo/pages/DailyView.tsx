import { DAILY, dailyImage, type DailyQuestion } from '../daily';
import { dayLabel } from '../dates';
import { Ext } from '../kit';
import type { QA } from '../lessons';
import { LETTERS, QUESTIONS } from '../questions';
import { Mcq } from './Mcq';
import { QUESTIONS_CRUMB } from './QuestionsViews';
import { Faq, GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

export const DAY = {
  title: 'سؤال اليوم ثقافة مالية توجيهي 2009 مع الإجابة | مختار ياسين',
  description:
    'سؤال جديد كل يوم في الثقافة المالية للصف الثاني عشر: اختيار من متعدد مع الإجابة الصحيحة وتفسيرها ورابط شرح الدرس، مجاناً وبلا تسجيل لجيل 2009.',
  h1: 'سؤال اليوم في الثقافة المالية',
  answer:
    'كل يوم سؤال جديد من دروس الثقافة المالية لجيل 2009. اختر إجابتك ليظهر لك التصحيح والتفسير، ثم أرسل السؤال إلى صديقك.',
  faq: [
    {
      q: 'متى ينزل سؤال اليوم؟',
      a: 'كل يوم بعد منتصف الليل بتوقيت الأردن. وتبقى أسئلة الأيام السابقة في الصفحة نفسها أسبوعين.',
    },
    {
      q: 'هل سؤال اليوم سؤال وزاري؟',
      a: 'لا، هو سؤال تدريبي من بنك أسئلة هذا الموقع على دروس كتاب الطالب. الأسئلة الوزارية تصدر عن وزارة التربية والتعليم.',
    },
    {
      q: 'هل أحتاج إلى تسجيل لأحل السؤال؟',
      a: 'لا. السؤال والتصحيح والتفسير مجانية وبلا تسجيل.',
    },
  ] as QA[],
};

const anchor = (date: string) => `d-${date}`;

/** نص السؤال كاملاً مع رابطه، فيقرؤه الصديق في واتساب قبل أن يفتح الموقع */
const shareText = ({ date, question, lesson }: DailyQuestion, site: string) =>
  [
    `سؤال اليوم في الثقافة المالية (${lesson.name}):`,
    question.q,
    ...question.options.map((o, i) => `${LETTERS[i]}) ${o}`),
    `الإجابة والتفسير: ${site}/daily/#${anchor(date)}`,
  ].join('\n');

export function DailyView({ ctx }: { ctx: PageCtx }) {
  const { root, site } = ctx;
  const [today, ...past] = DAILY;
  const lessonLink = ({ lesson }: DailyQuestion) => <a href={`${root}lessons/${lesson.slug}/`}>{lesson.name}</a>;
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB, QUESTIONS_CRUMB]} crumb="سؤال اليوم" h1={DAY.h1} answer={DAY.answer} toc={false}>
      <section aria-labelledby="today">
        <h2 id="today">سؤال {dayLabel(today.date)}</h2>
        <p>من درس: {lessonLink(today)}</p>
        <div className="mcq mcq-today" id={anchor(today.date)} data-answer={today.question.answer}>
          <Mcq item={today.question} />
        </div>
        <div className="doc-actions">
          {site && (
            <Ext href={`https://wa.me/?text=${encodeURIComponent(shareText(today, site))}`} className="btn btn-emerald">
              أرسل السؤال إلى صديقك
            </Ext>
          )}
          {ctx.has(dailyImage(today.date)) && (
            <a href={root + dailyImage(today.date)} download className="btn btn-ivory">
              نزّل السؤال صورة
            </a>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section aria-labelledby="previous">
          <h2 id="previous">أسئلة الأيام السابقة</h2>
          <ol className="mcq-list">
            {past.map((d) => (
              <li key={d.date} className="mcq" id={anchor(d.date)} data-answer={d.question.answer}>
                <p className="mcq-day">
                  {dayLabel(d.date)}، {lessonLink(d)}
                </p>
                <Mcq item={d.question} />
              </li>
            ))}
          </ol>
        </section>
      )}

      <h2>كيف تستفيد من سؤال اليوم؟</h2>
      <ol>
        <li>أجب قبل أن تفتح التفسير، حتى لو لم تكن متأكداً.</li>
        <li>إذا أخطأت فافتح شرح الدرس من الرابط الذي مع السؤال، واقرأ الجزء الذي يخصه فقط.</li>
        <li>الأسئلة تنتقل بين دروس الفصل درساً بعد درس، فارجع إلى أسئلة الأيام السابقة عندما تراجع.</li>
      </ol>

      <h2>تريد أسئلة أكثر؟</h2>
      <p>
        في <a href={`${root}questions/`}>بنك الأسئلة</a> {QUESTIONS.length} سؤالاً مرتبة بحسب الوحدة والدرس. وفي{' '}
        <a href={`${root}questions/#exam`}>الامتحان التجريبي</a> تختار الوحدات وعدد الأسئلة، ثم تتحدى صديقك بالأسئلة نفسها.
        وللقيود المحاسبية استخدم <a href={`${root}tools/journal-entry/`}>مدرّب القيود</a>.
      </p>

      <Faq items={DAY.faq} />
    </Shell>
  );
}
