import { DRILLS } from '../../tools/journalData';
import { FIELDS, RATIOS, computeRatios, labelOf, show, type RatioInput } from '../../tools/ratiosCore';
import { build, type Kind as RowKind, type Row } from '../../tools/statementsCore';
import { COMPANY, KIND, RATIO_COMPANY, RATIO_YEARS, fmt, trialBalance, type Kind } from '../example';
import { Formula, Statement, Table } from '../kit';
import type { QA } from '../lessons';
import { Faq, GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

export const JOURNAL_TOOL = {
  title: 'تدريب على القيود المحاسبية: مدرّب تفاعلي مع التصحيح',
  description:
    'تدرّب على تسجيل القيود المحاسبية مجاناً: عملية مالية جديدة كل مرة، تختار المدين والدائن فيظهر القيد الصحيح والسبب. مع جدول قيود جاهزة لأشهر 24 عملية.',
  h1: 'مدرّب القيود المحاسبية',
  answer:
    'يعطيك المدرّب عملية مالية، وتختار الحساب المدين والحساب الدائن، فيصحح لك ويشرح السبب. العملية التي تخطئ فيها تعود إليك بعد قليل. وتحت المدرّب جدول بالقيود الجاهزة لأشهر العمليات.',
  faq: [
    {
      q: 'كيف أعرف المدين من الدائن بسرعة؟',
      a: 'اسأل سؤالين: ما الحساب الذي تغيّر؟ وهل زاد أم نقص؟ الأصول والمصروفات مدينة عندما تزيد، والالتزامات وحقوق الملكية والإيرادات دائنة عندما تزيد.',
    },
    {
      q: 'لماذا يتكرر حساب الصندوق كثيراً؟',
      a: 'لأن أي قبض أو دفع نقدي يمر به: القبض يجعله مديناً، والدفع يجعله دائناً. أما الشيكات فتمر بحساب البنك.',
    },
  ] as QA[],
};

export function JournalToolView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="مدرّب القيود" h1={JOURNAL_TOOL.h1} answer={JOURNAL_TOOL.answer} toc={false}>
      <h2 id="trainer">ابدأ التدريب</h2>
      <div id="journal-app" className="tool">
        <p>المدرّب التفاعلي يحتاج إلى تفعيل JavaScript في المتصفح. الجدول أدناه فيه كل العمليات وقيودها.</p>
      </div>

      <h2 id="ready-entries">قيود جاهزة لأشهر العمليات المالية</h2>
      <p>غطِّ العمودين الأوسطين بيدك، وحاول أن تستنتج القيد قبل أن تراه.</p>
      <Table
        caption="أشهر العمليات في المؤسسات الخدمية وقيودها"
        head={['العملية', 'المدين (من ح/)', 'الدائن (إلى ح/)', 'السبب']}
        rows={DRILLS.map((d) => [d.text.replace('بمبلغ {n} دينار ', '').replace(' {n} دينار', ' مبلغاً').replace('{n} دينار', 'مبلغاً'), d.debit, d.credit, d.why])}
        wide
      />
      <p>
        شرح القاعدة بالتفصيل في درس <a href={`${root}lessons/double-entry/`}>نظرية القيد المزدوج</a>، وطريقة كتابة القيد في
        درس <a href={`${root}lessons/journal-entries/`}>القيود المحاسبية</a>.
      </p>
      <Faq items={JOURNAL_TOOL.faq} />
    </Shell>
  );
}

export const RATIO_TOOL = {
  title: 'حاسبة النسب المالية: السيولة والربحية والمديونية مع الشرح',
  description:
    'احسب نسبة التداول وهامش صافي الربح والعائد على الأصول وحقوق الملكية ونسب المديونية مجاناً، مع القانون ومعنى كل نتيجة ومثال محلول لسنتين.',
  h1: 'حاسبة النسب المالية',
  answer:
    'اكتب الأرقام التي عندك من قائمة الدخل وقائمة المركز المالي، فتحسب لك النسب الست المقررة في كتاب الطالب وتشرح معنى كل نتيجة. لا يلزم أن تملأ كل الخانات، فكل نسبة تحتاج إلى رقمين فقط.',
  faq: [
    {
      q: 'لماذا تُكتب نسبة التداول بالمرات والنسب الأخرى بالمئة؟',
      a: 'لأن نسبة التداول تجيب عن سؤال: كم مرة تغطي الأصول المتداولة الالتزامات المتداولة؟ أما النسب الأخرى فتقيس جزءاً من كل، فتُضرب في 100%.',
    },
    {
      q: 'من أين آخذ كل رقم؟',
      a: 'الإيرادات وصافي الربح من قائمة الدخل. الأصول والالتزامات وحقوق الملكية من قائمة المركز المالي.',
    },
  ] as QA[],
};

const strip = ({ year: _year, ...rest }: (typeof RATIO_YEARS)[number]): RatioInput => rest;

export function RatioToolView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const [before, now] = RATIO_YEARS;
  const a = computeRatios(strip(before));
  const b = computeRatios(strip(now));
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="حاسبة النسب المالية" h1={RATIO_TOOL.h1} answer={RATIO_TOOL.answer} toc={false}>
      <h2 id="calculator">احسب النسب</h2>
      <div id="ratios-app" className="tool" data-example={JSON.stringify(strip(now))}>
        <p>الحاسبة تحتاج إلى تفعيل JavaScript في المتصفح. القوانين والمثال المحلول أدناه يعملان بدونه.</p>
      </div>

      <h2 id="formulas">قوانين النسب الست</h2>
      {RATIOS.map((r) => (
        <Formula key={r.id} name={r.name} top={labelOf(r.top)} bottom={labelOf(r.bottom)} percent={r.percent} />
      ))}

      <h2 id="example">مثال محلول لسنتين</h2>
      <Table
        caption={`بيانات ${RATIO_COMPANY} بالدينار`}
        head={['البند', String(before.year), String(now.year)]}
        rows={FIELDS.map((f) => [f.label, fmt(before[f.key]), fmt(now[f.key])])}
      />
      <Table
        caption="النسب المحسوبة ومعناها"
        head={['النسبة', String(before.year), String(now.year), `معنى نتيجة ${now.year}`]}
        rows={b.map((r, i) => [r.def.name, show(a[i].value!, r.def.percent), show(r.value!, r.def.percent), r.def.read(r.value!)])}
        wide
      />
      <p>
        تحسنت السيولة والربحية، وانخفضت المديونية. لكن الحكم الكامل يحتاج إلى مقارنة الشركة بشركات القطاع نفسه، وهذا شرحه في
        درس <a href={`${root}lessons/financial-analysis/`}>التحليل المالي</a>. ولشرح كل نسبة بالتفصيل افتح درس{' '}
        <a href={`${root}lessons/financial-ratios/`}>النسب المالية</a>.
      </p>
      <Faq items={RATIO_TOOL.faq} />
    </Shell>
  );
}

export const STATEMENT_TOOL = {
  title: 'حاسبة القوائم المالية وميزان المراجعة وقيود الإقفال',
  description:
    'اكتب أرصدة الحسابات تحصل فوراً على ميزان المراجعة وقائمة الدخل وحقوق الملكية والمركز المالي وقيود الإقفال. أداة مجانية لطلبة الثقافة المالية والمحاسبة.',
  h1: 'حاسبة القوائم المالية وميزان المراجعة',
  answer:
    'اكتب اسم كل حساب ونوعه ورصيده. إذا توازن المجموعان ظهرت لك قائمة الدخل وقائمة حقوق الملكية وقائمة المركز المالي وقيود الإقفال. استخدمها لتتأكد من حلك بعد أن تحل المسألة بيدك.',
  faq: [
    {
      q: 'الميزان غير متوازن، أين الخطأ؟',
      a: 'راجع نوع كل حساب أولاً. إذا كان الفرق ضعف رصيد أحد الحسابات، فالأغلب أن هذا الحساب في الجانب الخطأ. وإذا كان الفرق يساوي رصيد حساب، فربما نسيته.',
    },
    {
      q: 'هل تصلح الحاسبة للمؤسسات التجارية؟',
      a: 'هي معدّة للمؤسسات الخدمية كما في كتاب الطالب، فلا تتعامل مع البضاعة وتكلفة المبيعات.',
    },
  ] as QA[],
};

const ROW_KIND: Record<Kind, RowKind> = {
  currentAsset: 'currentAsset',
  fixedAsset: 'fixedAsset',
  liability: 'currentLiability',
  capital: 'capital',
  drawings: 'drawings',
  revenue: 'revenue',
  expense: 'expense',
};

export function StatementToolView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const rows: Row[] = trialBalance()
    .rows.filter((r) => r.balance !== 0)
    .map((r) => ({ name: r.account, kind: ROW_KIND[KIND[r.account]], amount: Math.abs(r.balance) }));
  const s = build(rows);
  if (!s.balanced || s.totalAssets !== s.totalLiabilities + s.equity) throw new Error('مثال حاسبة القوائم غير متوازن');
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="حاسبة القوائم المالية" h1={STATEMENT_TOOL.h1} answer={STATEMENT_TOOL.answer} toc={false}>
      <h2 id="calculator">اكتب أرصدة الحسابات</h2>
      <div id="statements-app" className="tool" data-example={JSON.stringify(rows)}>
        <p>الحاسبة تحتاج إلى تفعيل JavaScript في المتصفح. هذا ناتج المثال: {COMPANY}.</p>
        <Statement
          caption={`قائمة الدخل: ${COMPANY}`}
          rows={[
            ...s.revenues.map((l) => ({ label: l.name, amount: l.amount })),
            ...s.expenses.map((l) => ({ label: l.name, amount: l.amount, minus: true })),
            { label: 'صافي الربح', amount: s.netIncome, strong: true },
          ]}
        />
      </div>

      <h2 id="how">كيف تبني الأداة القوائم؟</h2>
      <ol>
        <li>
          <strong>ميزان المراجعة:</strong> تضع كل رصيد في جانبه بحسب نوع الحساب، وتقارن المجموعين.
        </li>
        <li>
          <strong>قائمة الدخل:</strong> تطرح المصروفات من الإيرادات، فيظهر صافي الربح أو الخسارة.
        </li>
        <li>
          <strong>قائمة حقوق الملكية:</strong> رأس المال مع صافي الربح (أو ناقص الخسارة) ناقص المسحوبات الشخصية.
        </li>
        <li>
          <strong>قائمة المركز المالي:</strong> الأصول في جهة، والالتزامات مع حقوق الملكية في الجهة الأخرى، ويجب أن تتساوى
          الجهتان.
        </li>
        <li>
          <strong>قيود الإقفال:</strong> تقفل الإيرادات والمصروفات في ملخص الدخل، ثم ملخص الدخل والمسحوبات في رأس المال.
        </li>
      </ol>

      <h2 id="types">نوع كل حساب</h2>
      <Table
        caption="أمثلة على أنواع الحسابات"
        head={['النوع', 'أمثلة', 'رصيده', 'يظهر في']}
        rows={[
          ['أصل متداول', 'الصندوق، البنك، المدينون، أوراق القبض', 'مدين', 'المركز المالي'],
          ['أصل ثابت', 'الأثاث، الأجهزة، السيارات، المباني', 'مدين', 'المركز المالي'],
          ['أصل غير ملموس', 'شهرة المحل، براءة الاختراع', 'مدين', 'المركز المالي'],
          ['التزام متداول', 'الدائنون، أوراق الدفع', 'دائن', 'المركز المالي'],
          ['التزام غير متداول', 'قرض طويل الأجل', 'دائن', 'المركز المالي'],
          ['رأس المال', 'رأس المال', 'دائن', 'حقوق الملكية'],
          ['مسحوبات شخصية', 'المسحوبات الشخصية', 'مدين', 'حقوق الملكية'],
          ['إيراد', 'إيرادات الخدمات', 'دائن', 'قائمة الدخل'],
          ['مصروف', 'الرواتب، الإيجار، الكهرباء', 'مدين', 'قائمة الدخل'],
        ]}
      />
      <p>
        الشرح الكامل في دروس <a href={`${root}lessons/trial-balance/`}>ميزان المراجعة</a> و
        <a href={`${root}lessons/financial-statements/`}>القوائم المالية</a> و
        <a href={`${root}lessons/closing-accounts/`}>إقفال الحسابات</a>.
      </p>
      <Faq items={STATEMENT_TOOL.faq} />
    </Shell>
  );
}
