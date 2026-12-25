import { ONLINE_EXAMS } from '../../data/siteData';
import { Ext } from '../kit';
import { UNITS, lessonsOf, type UnitNo } from '../lessonIndex';
import type { QA } from '../lessons';
import { LETTERS, QUESTIONS, questionsOf } from '../questions';
import { Faq, GUIDE_CRUMB, Shell } from './Shell';
import type { Crumb, PageCtx } from './types';

export const QUESTIONS_CRUMB: Crumb = ['بنك الأسئلة', 'questions/'];
const TOTAL = QUESTIONS.length;
const PER_LESSON = questionsOf('l1').length;

export const HUB = {
  title: 'بنك أسئلة الثقافة المالية توجيهي 2009 مع الإجابات والتفسير',
  description: `${TOTAL} سؤال اختيار من متعدد في الثقافة المالية للصف الثاني عشر الفصل الأول مع تفسير كل إجابة، وامتحان تجريبي إلكتروني يحدد الدروس التي تحتاج مراجعة.`,
  h1: 'بنك أسئلة الثقافة المالية مع امتحان تجريبي',
  answer: `هنا ${TOTAL} سؤال اختيار من متعدد على الفصل الأول، ${PER_LESSON} أسئلة لكل درس، ولكل إجابة تفسير. تدرّب على وحدة واحدة، أو جرّب امتحاناً عشوائياً يعطيك النتيجة ويسمّي الدروس التي تحتاج أن تراجعها.`,
  faq: [
    {
      q: 'هل هذه أسئلة وزارية؟',
      a: 'لا، هي أسئلة تدريبية أُعدت لهذا الموقع على دروس كتاب الطالب. الأسئلة الوزارية تصدر عن وزارة التربية والتعليم.',
    },
    {
      q: 'هل الامتحان التجريبي مجاني؟',
      a: 'نعم، مجاني ولا يحتاج إلى تسجيل، ونتيجتك تبقى على جهازك فقط.',
    },
    {
      q: 'كم مرة أستطيع إعادة الامتحان؟',
      a: 'بلا حد، والأسئلة تُختار عشوائياً في كل مرة.',
    },
  ] as QA[],
};

export function QuestionsHubView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="بنك الأسئلة" h1={HUB.h1} answer={HUB.answer} toc={false}>
      <h2 id="exam">الامتحان التجريبي</h2>
      <div id="exam-app" className="tool" data-root={root}>
        <p>الامتحان التفاعلي يحتاج إلى تفعيل JavaScript في المتصفح. يمكنك حل أسئلة كل وحدة من الروابط أدناه بدونه.</p>
      </div>

      <h2>الأسئلة بحسب الوحدة</h2>
      {UNITS.map((u) => (
        <section key={u.no}>
          <h3 className="doc-unit">
            <a href={`${root}questions/unit-${u.no}/`}>
              أسئلة {u.ordinal}: {u.name}
            </a>
          </h3>
          <ul>
            {lessonsOf(u.no).map((l) => (
              <li key={l.slug}>
                <a href={`${root}questions/unit-${u.no}/#${l.slug}`}>{l.name}</a>: {questionsOf(l.key).length} أسئلة
              </li>
            ))}
          </ul>
        </section>
      ))}

      <h2>كيف تستفيد من الأسئلة؟</h2>
      <ol>
        <li>اقرأ شرح الدرس أولاً، ثم حل أسئلته دون الرجوع إلى الشرح.</li>
        <li>اقرأ تفسير كل سؤال أخطأت فيه، فالتفسير أهم من معرفة الحرف الصحيح.</li>
        <li>بعد إنهاء الوحدة جرّب امتحاناً عشوائياً عليها، وأعده بعد أسبوع.</li>
      </ol>

      <h2>امتحانات إلكترونية على جو أكاديمي</h2>
      <p>للأستاذ مختار ياسين أيضاً امتحانات محوسبة لدروس الوحدة الأولى:</p>
      <ul>
        {ONLINE_EXAMS.map((e) => (
          <li key={e.id}>
            <Ext href={e.url}>
              {e.title}: {e.topic}
            </Ext>
          </li>
        ))}
      </ul>

      <Faq items={HUB.faq} />
    </Shell>
  );
}

export const UNIT_QUESTIONS: Record<UnitNo, { title: string; description: string; h1: string; answer: string }> = {
  1: {
    title: 'أسئلة الوحدة الأولى ثقافة مالية مع الإجابات | توجيهي 2009',
    description:
      'أسئلة اختيار من متعدد على الوحدة الأولى في الثقافة المالية: الدورة المحاسبية، القيد المزدوج، القيود، اليومية، الأستاذ وميزان المراجعة، مع تفسير كل إجابة.',
    h1: 'أسئلة الوحدة الأولى مع الإجابات: الدورة المحاسبية',
    answer:
      'هذه أسئلة على دروس الوحدة الأولى الستة. حدد إجابتك ثم اقرأ التفسير. إذا أخطأت في أكثر من سؤالين في درس واحد، فارجع إلى شرحه قبل أن تنتقل إلى الدرس التالي لأن الدروس متسلسلة.',
  },
  2: {
    title: 'أسئلة الوحدة الثانية ثقافة مالية: القوائم والنسب مع الحل',
    description:
      'أسئلة محلولة على الوحدة الثانية في الثقافة المالية توجيهي 2009: القوائم المالية، إقفال الحسابات، التحليل المالي وحساب النسب المالية، مع تفسير كل إجابة.',
    h1: 'أسئلة الوحدة الثانية مع الإجابات: القوائم والتحليل المالي',
    answer:
      'هذه أسئلة على دروس الوحدة الثانية الأربعة، وكثير منها حسابي. جهّز ورقة وآلة حاسبة، واكتب القانون قبل أن تعوض الأرقام، ثم قارن طريقتك بالتفسير.',
  },
  3: {
    title: 'أسئلة الوحدة الثالثة ثقافة مالية: القطاع المالي مع الإجابات',
    description:
      'أسئلة اختيار من متعدد على الوحدة الثالثة في الثقافة المالية: الأسواق المالية، الأصول المالية، البنك المركزي والسياسة النقدية، والاستقرار المالي، مع التفسير.',
    h1: 'أسئلة الوحدة الثالثة مع الإجابات: القطاع المالي',
    answer:
      'هذه أسئلة على دروس الوحدة الثالثة الأربعة. معظمها يختبر التمييز بين مفهومين متشابهين، مثل السوق الأولية والثانوية أو السهم والسند، فانتبه إلى الكلمة التي تفرق بينهما.',
  },
};

export function UnitQuestionsView({ ctx, unit }: { ctx: PageCtx; unit: UnitNo }) {
  const { root } = ctx;
  const meta = UNIT_QUESTIONS[unit];
  const u = UNITS.find((x) => x.no === unit)!;
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB, QUESTIONS_CRUMB]} crumb={`أسئلة ${u.ordinal}`} h1={meta.h1} answer={meta.answer}>
      {lessonsOf(unit).map((l) => (
        <section key={l.slug} className="mcq-group" aria-labelledby={l.slug}>
          <h2 id={l.slug}>أسئلة {l.name}</h2>
          <p>
            الشرح: <a href={`${root}lessons/${l.slug}/`}>{l.name}</a>
          </p>
          <ol className="mcq-list">
            {questionsOf(l.key).map((item) => (
              <li key={item.id} className="mcq" data-answer={item.answer}>
                <p className="mcq-q">{item.q}</p>
                <ul className="mcq-options">
                  {item.options.map((o, i) => (
                    <li key={o}>
                      <b>{LETTERS[i]})</b> <span>{o}</span>
                    </li>
                  ))}
                </ul>
                <details>
                  <summary>الإجابة والتفسير</summary>
                  <p>
                    <strong>
                      {LETTERS[item.answer]}) {item.options[item.answer]}.
                    </strong>{' '}
                    {item.why}
                  </p>
                </details>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <nav className="doc-pager" aria-label="التنقل بين الوحدات">
        {unit > 1 ? <a href={`${root}questions/unit-${unit - 1}/`}>أسئلة الوحدة السابقة</a> : <a href={`${root}questions/`}>بنك الأسئلة</a>}
        {unit < 3 ? <a href={`${root}questions/unit-${unit + 1}/`}>أسئلة الوحدة التالية</a> : <a href={`${root}questions/#exam`}>جرّب الامتحان التجريبي</a>}
      </nav>
    </Shell>
  );
}
