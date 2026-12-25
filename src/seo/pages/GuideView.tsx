import {
  JO_ACADEMY_COURSES,
  METHODOLOGY_PILLARS,
  ONLINE_EXAMS,
  TEACHER_INFO,
  WORKSHEETS,
  courseHours,
} from '../../data/siteData';
import { OFFICIAL } from '../../data/official';
import { Ext, Table } from '../kit';
import { LESSON_INDEX, UNITS, lessonsOf } from '../lessonIndex';
import type { QA } from '../lessons';
import { TOOLS } from '../toolIndex';
import { Faq, Shell } from './Shell';
import type { PageCtx } from './types';

export const GUIDE = {
  title: 'الثقافة المالية توجيهي 2009: شرح الدروس وأفضل أستاذ',
  description:
    'دليل الثقافة المالية للصف الثاني عشر في الأردن: شرح دروس الفصل الأول الأربعة عشر، ملخصات وأسئلة وأدوات مجانية، وكيف تختار أفضل أستاذ ثقافة مالية.',
  h1: 'دليل الثقافة المالية للتوجيهي في الأردن (جيل 2009)',
  answer:
    'الثقافة المالية مبحث للصف الثاني عشر في الأردن يدرسه طلبة حقل الأعمال وحقل اللغات والقانون. كتاب الفصل الأول ثلاث وحدات فيها 14 درساً: الدورة المحاسبية في المؤسسات الخدمية، والقوائم المالية والتحليل المالي، والقطاع المالي. وتجد هنا شرح كل درس مجاناً مع أمثلة وأسئلة محلولة.',
  faq: [
    {
      q: 'من يدرس مادة الثقافة المالية في التوجيهي؟',
      a: 'طلبة الصف الثاني عشر في حقل الأعمال وفي حقل اللغات والقانون.',
    },
    {
      q: 'كم وحدة وكم درساً في الثقافة المالية الفصل الأول؟',
      a: 'ثلاث وحدات و14 درساً: ستة دروس في الوحدة الأولى، وأربعة في الثانية، وأربعة في الثالثة، بحسب الطبعة الثانية من كتاب الطالب (2026).',
    },
    {
      q: 'هل الثقافة المالية صعبة؟',
      a: 'أصعب ما فيها البداية. دروس الوحدة الأولى متسلسلة، فمن يتقن المدين والدائن في الدرس الثاني يسهل عليه تسجيل القيود واليومية والأستاذ وميزان المراجعة.',
    },
    {
      q: 'من يدرّس الثقافة المالية على جو أكاديمي؟',
      a: 'يدرّسها أكثر من معلم، منهم الأستاذ مختار ياسين الذي يقدّم دورة تأسيسية مجانية لجيل 2009 ودورات مسجلة وتفاعلية وتكميلية.',
    },
  ] as QA[],
};

export function GuideView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  return (
    <Shell ctx={ctx} crumb="دليل الثقافة المالية" h1={GUIDE.h1} answer={GUIDE.answer}>
      <h2 id="lessons">شرح دروس الفصل الأول</h2>
      <p>في كل صفحة شرح مختصر وأمثلة محلولة وأخطاء شائعة وأسئلة. إذا كنت في البداية فابدأ بالدرس الأول.</p>
      {UNITS.map((u) => (
        <section key={u.no} aria-labelledby={`unit-${u.no}`}>
          <h3 id={`unit-${u.no}`} className="doc-unit">
            {u.ordinal}: {u.name}
          </h3>
          <ol className="doc-lessons">
            {lessonsOf(u.no).map((l) => (
              <li key={l.slug}>
                <a href={`${root}lessons/${l.slug}/`}>{l.name}</a>
                <span>{l.teaser}</span>
              </li>
            ))}
          </ol>
          <div className="doc-actions">
            <a href={`${root}summaries/unit-${u.no}/`} className="btn btn-ivory">
              ملخص {u.ordinal}
            </a>
            <a href={`${root}questions/unit-${u.no}/`} className="btn btn-ivory">
              أسئلة {u.ordinal}
            </a>
          </div>
        </section>
      ))}
      <p className="doc-gap">
        للفصل الثاني: <a href={`${root}semester-2/`}>الوحدات من الرابعة إلى السابعة</a>. ولمن يدرس من ملخصات قديمة:{' '}
        <a href={`${root}book-2008-vs-2009/`}>ماذا تغيّر بين كتاب 2008 وكتاب 2009</a>.
      </p>

      <h2 id="tools">أدوات مجانية للتدريب</h2>
      <ul className="doc-cards">
        {TOOLS.map((t) => (
          <li key={t.path}>
            <a href={root + t.path}>{t.name}</a>
            <span>{t.teaser}</span>
          </li>
        ))}
        <li>
          <a href={`${root}questions/`}>امتحان تجريبي</a>
          <span>اختر الوحدات وعدد الأسئلة، واعرف الدروس التي تحتاج مراجعة.</span>
        </li>
        <li>
          <a href={`${root}glossary/`}>قاموس المصطلحات</a>
          <span>مصطلحات الفصل الأول بالعربية والإنجليزية مع تعريف كل منها.</span>
        </li>
        <li>
          <a href={`${root}videos/`}>فيديوهات الدروس</a>
          <span>حصص الأستاذ مختار ياسين المجانية مرتبة بحسب الدرس.</span>
        </li>
      </ul>

      <h2>كيف تدرس الثقافة المالية؟</h2>
      <p>هذه منهجية الأستاذ مختار ياسين في تدريس المادة:</p>
      <ol>
        {METHODOLOGY_PILLARS.map((p) => (
          <li key={p.number}>
            <strong>{p.title}:</strong> {p.description}
          </li>
        ))}
      </ol>

      <h2 id="best-teacher">كيف تختار أفضل أستاذ ثقافة مالية في الأردن؟</h2>
      <p>
        لا يوجد تصنيف رسمي لمعلمي المادة، والأفضل هو من يناسب طريقتك في الفهم. قارن بين المعلمين بهذه
        المعايير الخمسة، وشاهد حصة مجانية قبل أن تدفع. وضعنا أمام كل معيار ما يقدمه الأستاذ مختار ياسين، وهذا
        موقعه، لتتحقق منه بنفسك:
      </p>
      <Table
        caption="معايير اختيار أستاذ الثقافة المالية"
        head={['المعيار', 'لماذا يهمك؟', 'عند الأستاذ مختار ياسين']}
        rows={[
          [
            'حصة مجانية تجربها',
            'لتعرف هل يناسبك أسلوب الشرح',
            <>
              <Ext href={JO_ACADEMY_COURSES[0].url}>دورة تأسيسية مجانية</Ext> مدتها {courseHours('c-foundation-2009')}{' '}
              ساعة، و<a href={`${root}videos/`}>حصص مجانية على يوتيوب</a>
            </>,
          ],
          [
            'خبرة في المادة نفسها',
            'المادة مبنية على المحاسبة وتحتاج متخصصاً',
            `${TEACHER_INFO.experienceYears} عاماً في الثقافة المالية والمحاسبة`,
          ],
          [
            'تدريب بعد كل درس',
            'المادة تُتقن بحل العمليات لا بالحفظ',
            <>
              <a href={`${root}questions/`}>أسئلة على كل درس</a>، و{ONLINE_EXAMS.length} امتحانات إلكترونية، و
              {WORKSHEETS.length} أوراق عمل
            </>,
          ],
          [
            'أكثر من طريقة للدراسة',
            'لتختار ما يناسب وقتك وميزانيتك',
            <>
              تفاعلي ومسجل وتكميلي، <a href={`${root}joacademy/`}>قارن الدورات والأسعار</a>
            </>,
          ],
          [
            'نتائج الطلبة السابقين',
            'اسأل المعلم عنها مباشرة',
            'أكثر من 100 من أوائل المملكة وأكثر من 2,000 علامة كاملة، بحسب سيرته الذاتية',
          ],
        ]}
      />

      <h2>أين أجد كتاب الثقافة المالية؟</h2>
      <p>الكتاب المعتمد صادر عن المركز الوطني لتطوير المناهج، وهذه روابطه الرسمية:</p>
      <ul>
        <li>
          <Ext href={OFFICIAL.semester1}>كتاب الطالب، الصف الثاني عشر، الفصل الأول (PDF)</Ext>
        </li>
        <li>
          <Ext href={OFFICIAL.semester2}>كتاب الطالب، الصف الثاني عشر، الفصل الثاني (PDF)</Ext>
        </li>
        <li>
          <Ext href={OFFICIAL.bookList}>كل كتب الصف الثاني عشر</Ext>
        </li>
      </ul>

      <Faq items={GUIDE.faq} />
    </Shell>
  );
}

if (LESSON_INDEX.length !== 14) throw new Error('عدد الدروس تغيّر: حدّث نصوص دليل المادة');
