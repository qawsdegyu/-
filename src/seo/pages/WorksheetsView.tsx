import { ONLINE_EXAMS, WORKSHEETS } from '../../data/siteData';
import { OFFICIAL } from '../../data/official';
import { VIDEOS, watchUrl } from '../../data/videos';
import { Ext, Table } from '../kit';
import { LESSON_INDEX, SEMESTER_NAME, UNITS } from '../lessonIndex';
import type { QA } from '../lessons';
import { ExamList } from './ExamList';
import { Faq, GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

const SOLVED = VIDEOS.filter((v) => v.kind === 'worksheet');

export const WORK = {
  title: 'كتاب الثقافة المالية الصف الثاني عشر PDF وأوراق عمل ودوسية',
  description: `كتاب الثقافة المالية توجيهي 2009 PDF للفصلين من المصدر الرسمي، و${WORKSHEETS.length} أوراق عمل، ودوسية ملخصات للوحدات السبع جاهزة للطباعة، و${ONLINE_EXAMS.length} امتحاناً إلكترونياً مجاناً.`,
  h1: 'كتاب الثقافة المالية وأوراق العمل والدوسية (توجيهي 2009)',
  answer: `كل ملفات الثقافة المالية للصف الثاني عشر في صفحة واحدة: كتاب الطالب للفصلين من المركز الوطني لتطوير المناهج، و${WORKSHEETS.length} أوراق عمل للأستاذ مختار ياسين، وملخصات الوحدات السبع جاهزة للطباعة، و${ONLINE_EXAMS.length} امتحاناً إلكترونياً على جو أكاديمي.`,
  faq: [
    {
      q: 'هل توجد دوسية ثقافة مالية مجانية لجيل 2009؟',
      a: 'نعم. افتح ملخصات الوحدات السبع في هذه الصفحة واطبعها أو احفظها PDF، وأضف إليها أوراق العمل وأسئلة كل وحدة مع الإجابات، فتصبح معك دوسية كاملة للفصلين.',
    },
    {
      q: 'هل تكفي الدوسية بدل كتاب الثقافة المالية؟',
      a: 'لا. الكتاب هو المرجع المعتمد، والدوسية للمراجعة والتدريب. اقرأ الدرس من الكتاب أولاً، ثم استخدم الملخص لتثبيت المهم.',
    },
    {
      q: 'أين أجد حل أوراق عمل الثقافة المالية؟',
      a: 'ورقة عمل القيد المزدوج وورقة عمل القوائم المالية محلولتان خطوة بخطوة في فيديوهات الأستاذ مختار ياسين على يوتيوب، وروابطهما في هذه الصفحة. ولباقي الأوراق اسأل الأستاذ عبر واتساب.',
    },
  ] as QA[],
};

export function WorksheetsView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="الكتاب وأوراق العمل" h1={WORK.h1} answer={WORK.answer}>
      <h2 id="book">كتاب الثقافة المالية PDF</h2>
      <p>الروابط من موقع المركز الوطني لتطوير المناهج، وهي الطبعة المعتمدة لجيل 2009:</p>
      <ul className="doc-cards">
        <li>
          <Ext href={OFFICIAL.semester1}>كتاب الفصل الأول (PDF)</Ext>
          <span>ثلاث وحدات: الدورة المحاسبية، والقوائم المالية والتحليل المالي، والقطاع المالي.</span>
        </li>
        <li>
          <Ext href={OFFICIAL.semester2}>كتاب الفصل الثاني (PDF)</Ext>
          <span>أربع وحدات: المؤسسات الدولية، والاستدامة المالية، والذكاء الاصطناعي، والسياسات الاقتصادية.</span>
        </li>
      </ul>
      <p className="doc-gap">
        معك نسخة أقدم؟ راجع <a href={`${root}book-2008-vs-2009/`}>الفرق بين كتاب 2008 وكتاب 2009</a> قبل أن تدرس منها.
      </p>

      <h2 id="worksheets">أوراق عمل الثقافة المالية</h2>
      <ul className="doc-cards">
        {WORKSHEETS.map((w) => (
          <li key={w.id}>
            <Ext href={w.url}>{w.title} (PDF)</Ext>
            <span>{w.subtitle}.</span>
          </li>
        ))}
      </ul>
      <p className="doc-gap">حاول أن تحل الورقة وحدك أولاً، ثم قارن حلك بالفيديو:</p>
      <ul>
        {SOLVED.map((v) => (
          <li key={v.id}>
            <Ext href={watchUrl(v.id)}>{v.title}</Ext>
          </li>
        ))}
      </ul>

      <h2 id="dossier">دوسية الثقافة المالية: ملخص وأسئلة لكل وحدة</h2>
      <p>كل ملخص صفحة جاهزة للطباعة أو الحفظ PDF، ومعه أسئلة اختيار من متعدد مع تفسير كل إجابة.</p>
      <Table
        caption="ملخصات وأسئلة وحدات الثقافة المالية"
        head={['الوحدة', 'الفصل', 'الملخص', 'الأسئلة']}
        rows={UNITS.map((u) => [
          `${u.ordinal}: ${u.name}`,
          SEMESTER_NAME[u.semester],
          <a href={`${root}summaries/unit-${u.no}/`}>ملخص {u.ordinal}</a>,
          <a href={`${root}questions/unit-${u.no}/`}>أسئلة {u.ordinal}</a>,
        ])}
      />

      <h2 id="exams">امتحانات ثقافة مالية إلكترونية</h2>
      <p>
        امتحانات الأستاذ على جو أكاديمي لدروس الفصل الأول ووحداته. وللفصلين معاً جرّب{' '}
        <a href={`${root}questions/`}>الامتحان التجريبي</a> على هذا الموقع.
      </p>
      <ExamList />

      <h2 id="revision">كيف تراجع قبل الامتحان؟</h2>
      <ol>
        <li>
          <strong>ابدأ بالملخص:</strong> اقرأ ملخص الوحدة، وضع علامة على كل نقطة لا تستطيع شرحها بكلماتك.
        </li>
        <li>
          <strong>ارجع إلى الدرس:</strong> افتح <a href={`${root}financial-literacy/#lessons`}>شرح الدرس</a> للنقاط التي
          وضعت عليها علامة فقط.
        </li>
        <li>
          <strong>حل بيدك:</strong> في الوحدتين الأولى والثانية سجّل القيود وأعدّ القوائم على ورقة، ولا تكتفِ بقراءة الحل.{' '}
          <a href={`${root}tools/journal-entry/`}>مدرّب القيود</a> يعطيك عمليات جديدة كل مرة.
        </li>
        <li>
          <strong>اختبر نفسك:</strong> قدّم الامتحان التجريبي، وراجع الدروس التي يحددها لك في النتيجة، ثم أعده.
        </li>
      </ol>

      <Faq items={WORK.faq} />
    </Shell>
  );
}

if (LESSON_INDEX.length !== 28 || UNITS.length !== 7) throw new Error('عدد الوحدات تغيّر: حدّث نصوص صفحة الكتاب وأوراق العمل');
if (!['-l37AwkfbGQ', 'nMaWQqvPB-I'].every((id) => SOLVED.some((v) => v.id === id))) {
  throw new Error('فيديو حل ورقة عمل لم يعد موجوداً: حدّث أسئلة صفحة الكتاب وأوراق العمل');
}
