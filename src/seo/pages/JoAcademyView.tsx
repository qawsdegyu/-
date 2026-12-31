import {
  JO_ACADEMY_COURSES,
  JO_COURSES_COUNT,
  JO_UPDATED,
  TEACHER_INFO,
  courseHours,
  coursePrice,
  jod,
} from '../../data/siteData';
import { Ext, Table } from '../kit';
import type { QA } from '../lessons';
import { ExamList } from './ExamList';
import { Faq, Shell } from './Shell';
import type { PageCtx } from './types';

const recorded = jod(coursePrice('c-recorded-1-2009'));
const live = jod(coursePrice('c-interactive-1-2009'));
const old = jod(coursePrice('c-takmeeli-2008-1'));

export const JO = {
  title: 'دورات مختار ياسين جو أكاديمي | الثقافة المالية 2009 والأسعار',
  description:
    'أسعار ومدد دورات الأستاذ مختار ياسين في الثقافة المالية على جو أكاديمي: الدورة التأسيسية المجانية، المسجلة 50 دينار، التفاعلية 60 دينار، والتكميلي 2008.',
  h1: 'دورات الثقافة المالية مع مختار ياسين على جو أكاديمي',
  answer: `يقدّم الأستاذ مختار ياسين (${TEACHER_INFO.nccdRole}) ${JO_COURSES_COUNT} دورة في الثقافة المالية على منصة جو أكاديمي: لجيل 2009 دورة تأسيسية مجانية (0 دينار)، ودورة مسجلة بسعر ${recorded} لكل فصل، ودورة تفاعلية 6G بسعر ${live} لكل فصل، ولجيل 2008 دورات تكميلي بسعر ${old} (آخر تحديث: ${JO_UPDATED.label}).`,
  faq: [
    {
      q: 'هل دورة مختار ياسين التأسيسية على جو أكاديمي مجانية؟',
      a: `نعم، الدورة التأسيسية لجيل 2009 سعرها 0 دينار ومدتها ${courseHours('c-foundation-2009')} ساعة.`,
    },
    {
      q: 'ما الفرق بين الدورة التفاعلية والدورة المسجلة؟',
      a: `المسجلة تشاهدها في أي وقت وسعرها ${recorded} للفصل. التفاعلية تحمل على المنصة وسم 6G وسعرها ${live} للفصل.`,
    },
    {
      q: 'ما هي باقات المدارس والتكميلي على جو أكاديمي؟',
      a: `تتوفر لطلبة المدارس المشتركة بالبرنامج دورة المدارس ببطاقة المدرسة (${courseHours('c-schools-2009')} ساعة)، ولطلبة جيل 2008 دورات التكميلي والتكميلي المكثف بسعر ${old}.`,
    },
    {
      q: 'هل هذا موقع جو أكاديمي الرسمي؟',
      a: 'لا، هذا موقع الأستاذ مختار ياسين. التسجيل والدفع يتمان على موقع جو أكاديمي نفسه.',
    },
  ] as QA[],
};

export function JoAcademyView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  return (
    <Shell ctx={ctx} crumb="دورات جو أكاديمي" h1={JO.h1} answer={JO.answer}>
      <h2 id="pricing">كم سعر كل دورة وكم مدتها؟</h2>
      <Table
        caption="دورات مختار ياسين المختارة على جو أكاديمي، والأسعار بالدينار الأردني (JOD)"
        head={['الدورة', 'النوع', 'المدة', 'السعر']}
        rows={JO_ACADEMY_COURSES.map((c) => {
          const val = c.id === 'c-schools-2009' ? undefined : coursePrice(c.id);
          return [
            <Ext href={c.url}>{c.title}</Ext>,
            c.badge,
            <span data-live="">{c.duration}</span>,
            val !== undefined ? <data value={String(val)}>{c.price}</data> : c.price,
          ];
        })}
      />
      <p>
        دورات الفصل الثاني ما زالت تُضاف إليها الحصص، فمدتها ستزيد. الأسعار قد تتغير، والسعر المعتمد هو الظاهر
        على <Ext href={TEACHER_INFO.joAcademyProfile}>صفحة الأستاذ في جو أكاديمي</Ext>، وفيها كل دوراته، وعددها{' '}
        {JO_COURSES_COUNT}. آخر تحديث للأرقام: <time dateTime={JO_UPDATED.iso}>{JO_UPDATED.label}</time>.
      </p>

      <h2 id="comparison">مقارنة عملية بين باقات الدورات: كيف تختار الأنسب؟</h2>
      <Table
        caption="مقارنة مسارات دورات الأستاذ مختار ياسين على جو أكاديمي"
        head={['نوع الدورة', 'الجيل المستهدف', 'المدة الحالية', 'السعر المعلن', 'نمط المتابعة وأنسب طالب']}
        rows={[
          [
            'الدورة التأسيسية',
            'جيل 2009 (ف1)',
            `${courseHours('c-foundation-2009')} ساعة`,
            'مجانية (0 دينار)',
            'للبداية من الصفر وتجربة أسلوب الأستاذ مجاناً قبل الاشتراك',
          ],
          [
            'الدورة المسجلة',
            'جيل 2009 (ف1 / ف2)',
            `${courseHours('c-recorded-1-2009')} / ${courseHours('c-recorded-2-2009')}+ ساعة`,
            `${recorded} للفصل`,
            'مشاهدة مرنة بأي وقت مع امتحانات إلكترونية (تناسب أصحاب الجداول المزدحمة)',
          ],
          [
            'الدورة التفاعلية (6G)',
            'جيل 2009 (ف1 / ف2)',
            `${courseHours('c-interactive-1-2009')} / ${courseHours('c-interactive-2-2009')}+ ساعة`,
            `${live} للفصل`,
            'حصص مباشرة تفاعلية + أرشيف الحصص للالتزام الأسبوعي وطرح الأسئلة',
          ],
          [
            'دورة برنامج المدارس',
            'جيل 2009 (ف1)',
            `${courseHours('c-schools-2009')} ساعة`,
            'تفعيل ببطاقة المدرسة',
            'لطلبة المدارس المشتركة ببرنامج جو أكاديمي المدرسي',
          ],
          [
            'دورات التكميلي والمكثف',
            'جيل 2008 (ف1 / مكثف)',
            `${courseHours('c-takmeeli-2008-1')} / ${courseHours('c-takmeeli-2008-m')} ساعة`,
            `${old} للدورة`,
            'للطلبة المعيدين على منهاج الطبعة الأولى ومراجعة الامتحان السريعة',
          ],
        ]}
        wide
      />

      <h2>أي دورة تناسبك؟</h2>
      <ul>
        <li>
          <strong>لم تبدأ بعد:</strong> جرّب الدورة التأسيسية المجانية أولاً.
        </li>
        <li>
          <strong>تريد الدراسة بحسب وقتك:</strong> الدورة المسجلة.
        </li>
        <li>
          <strong>تفضّل التفاعل أثناء الشرح:</strong> الدورة التفاعلية.
        </li>
        <li>
          <strong>جيل 2008 وتعيد المادة:</strong> دورات التكميلي، ومنها نسخة مكثفة.
        </li>
        <li>
          <strong>مدرستك مشتركة ببرنامج المدارس:</strong> دورة المدارس بتفعيل البطاقة.
        </li>
      </ul>

      <h2>كيف تسجّل؟</h2>
      <ol>
        <li>افتح الدورة من الجدول أعلاه.</li>
        <li>سجّل الدخول إلى حسابك على جو أكاديمي أو أنشئ حساباً.</li>
        <li>اختر الشراء، أو «احصل على الدورة مجاناً» للدورة التأسيسية.</li>
      </ol>

      <h2>امتحانات إلكترونية على جو أكاديمي</h2>
      <ExamList />
      <p>
        قبل الامتحان راجع <a href={`${root}financial-literacy/#lessons`}>شرح الدروس</a> أو{' '}
        ملخص الوحدة: <a href={`${root}summaries/unit-1/`}>الأولى</a>، <a href={`${root}summaries/unit-2/`}>الثانية</a>،{' '}
        <a href={`${root}summaries/unit-3/`}>الثالثة</a>.
      </p>

      <Faq items={JO.faq} />
    </Shell>
  );
}
