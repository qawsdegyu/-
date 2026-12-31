import { TEACHER_INFO } from '../../data/siteData';
import { OFFICIAL } from '../../data/official';
import { computeRatios, show } from '../../tools/ratiosCore';
import { build, type Result } from '../../tools/statementsCore';
import {
  ADALA_ROWS,
  AMAL_ROWS,
  MCQ,
  NAJAH,
  NOOR,
  PETRA_RATIOS,
  SMART,
  UFUQ,
  UNION,
  UNIT2_CLOSING_CAPITAL,
  UNIT2_CLOSING_TXNS,
  UNIT2_MCQ,
  UNIT2_TRUE_FALSE,
  type Answer,
} from '../bookAnswers';
import { fmt, trialBalance, type Txn } from '../example';
import { EntryBox, Ext, LedgerPage, Statement, Table } from '../kit';
import type { QA } from '../lessons';
import { Faq, GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

export const BOOK1 = {
  title: 'حل أسئلة كتاب الثقافة المالية توجيهي 2009: الوحدة الأولى',
  description:
    'حل أسئلة الوحدة الأولى من كتاب الثقافة المالية للصف الثاني عشر: أسئلة «أقيّم تعلّمي» للدروس الستة واختبار نهاية الوحدة، مع القيود ودفتر الأستاذ وميزان المراجعة.',
  h1: 'حل أسئلة كتاب الثقافة المالية: الوحدة الأولى',
  answer:
    'هنا حل أسئلة «أقيّم تعلّمي» للدروس الستة في الوحدة الأولى وحل اختبار نهاية الوحدة، أي الصفحات من 12 إلى 57 في كتاب الفصل الأول، مع سبب الإجابة والقيود والأستاذ وميزان المراجعة. حل السؤال وحدك أولاً، ثم قارن.',
  faq: [
    {
      q: 'هل هذه الحلول من الكتاب نفسه؟',
      a: 'لا. الكتاب فيه الأسئلة فقط، والحلول من إعداد موقع الأستاذ مختار ياسين، وراجعها الأستاذ قبل نشرها.',
    },
    {
      q: 'هل كتابة القيد باسم حساب مختلف خطأ؟',
      a: 'ليس دائماً. قد تكتب «الدائنون» أو «شركة النخبة»، والمهم أن يكون الحساب من النوع الصحيح وفي الطرف الصحيح وبالمبلغ الصحيح. إذا حدد السؤال اسم الحساب فاكتبه كما هو.',
    },
    {
      q: 'أين أجد أسئلة إضافية على الوحدة الأولى؟',
      a: 'في بنك الأسئلة على هذا الموقع 8 أسئلة اختيار من متعدد لكل درس مع تفسير كل إجابة، ومدرّب للقيود المحاسبية تتدرب فيه على عمليات جديدة.',
    },
  ] as QA[],
};

export function Answers({ items }: { items: Answer[] }) {
  return (
    <ol>
      {items.map((x) => (
        <li key={x.q}>
          {x.q}
          {/[؟…]$/.test(x.q) ? ' ' : ': '}
          <strong>{x.a}</strong>
          {!/[.؟…]$/.test(x.a) && '.'} {x.why}
        </li>
      ))}
    </ol>
  );
}

export function Explain({ root, slug, name, page }: { root: string; slug: string; name: string; page: string }) {
  return (
    <p>
      الأسئلة في {page} من الكتاب. الشرح: <a href={`${root}lessons/${slug}/`}>{name}</a>
    </p>
  );
}

const Entries = ({ txns }: { txns: Txn[] }) =>
  txns.map((t) => (
    <EntryBox
      key={t.no}
      text={
        <>
          القيد {t.no}، <bdi dir="ltr">{t.date}</bdi>: {t.text}.
        </>
      }
      debit={t.debit}
      credit={t.credit}
    />
  ));

/** صفحات الأستاذ لكل حسابات السؤال، بترتيب ظهورها في القيود */
const Ledgers = ({ txns, periodEnd, nextPeriod }: { txns: Txn[]; periodEnd: string; nextPeriod: string }) =>
  trialBalance(txns).rows.map((r) => (
    <LedgerPage key={r.account} account={r.account} txns={txns} periodEnd={periodEnd} nextPeriod={nextPeriod} />
  ));

function Trial({ caption, rows }: { caption: string; rows: [account: string, balance: number][] }) {
  const total = rows.reduce((s, [, b]) => s + Math.max(b, 0), 0);
  if (rows.reduce((s, [, b]) => s + b, 0) !== 0) throw new Error(`${caption}: الميزان غير متوازن`);
  return (
    <Table
      caption={caption}
      head={['الأرصدة المدينة', 'الأرصدة الدائنة', 'اسم الحساب']}
      rows={rows.filter(([, b]) => b).map(([name, b]) => [b > 0 ? fmt(b) : '', b < 0 ? fmt(-b) : '', name])}
      foot={[fmt(total), fmt(total), 'الإجمالي']}
    />
  );
}

function StatementSuite({
  company,
  periodLabel,
  bsDateLabel,
  result,
  isLetter = 'أ',
  eqLetter = 'ب',
  bsLetter = 'جـ',
}: {
  company: string;
  periodLabel?: string;
  bsDateLabel?: string;
  result: Result;
  isLetter?: string;
  eqLetter?: string;
  bsLetter?: string;
}) {
  const period = periodLabel ? ` ${periodLabel}` : '';
  const bsDate = bsDateLabel ? ` ${bsDateLabel}` : '';
  const profit = result.netIncome >= 0;
  return (
    <>
      <Statement
        caption={`${isLetter}- قائمة الدخل ل${company}${period} (بالدينار)`}
        rows={[
          { label: 'الإيرادات', title: true },
          ...result.revenues.map((l) => ({ label: l.name, amount: l.amount })),
          { label: 'إجمالي الإيرادات', amount: result.totalRevenue, strong: true },
          { label: 'المصروفات', title: true },
          ...result.expenses.map((l) => ({ label: l.name, amount: l.amount })),
          { label: 'إجمالي المصروفات', amount: result.totalExpense, minus: true, strong: true },
          { label: profit ? 'صافي الربح' : 'صافي الخسارة', amount: Math.abs(result.netIncome), minus: !profit, strong: true },
        ]}
      />
      <Statement
        caption={`${eqLetter}- قائمة حقوق الملكية ل${company}${period} (بالدينار)`}
        rows={[
          { label: 'رأس المال في بداية المدة', amount: result.capital },
          { label: profit ? 'يُضاف: صافي الربح' : 'يُخصم: صافي الخسارة', amount: Math.abs(result.netIncome), minus: !profit },
          { label: 'يُخصم: المسحوبات الشخصية', amount: result.drawings, minus: true },
          { label: 'رأس المال في نهاية المدة (صافي حقوق الملكية)', amount: result.equity, strong: true },
        ]}
      />
      <div className="doc-t">
        <Statement
          caption={`${bsLetter}- قائمة المركز المالي — الأصول${bsDate}`}
          rows={[
            ...result.groups.flatMap((g) =>
              g.lines.length === 1 && g.lines[0].name === g.title
                ? [{ label: g.lines[0].name, amount: g.lines[0].amount }]
                : [
                    { label: g.title, title: true as const },
                    ...g.lines.map((l) => ({ label: l.name, amount: l.amount })),
                    { label: `مجموع ${g.title}`, amount: g.total, strong: true },
                  ]
            ),
            { label: 'إجمالي الأصول', amount: result.totalAssets, strong: true },
          ]}
        />
        <Statement
          caption={`${bsLetter}- قائمة المركز المالي — الالتزامات وحقوق الملكية${bsDate}`}
          rows={[
            ...result.debts.flatMap((d) =>
              d.lines.length === 1 && d.lines[0].name === d.title
                ? [{ label: d.lines[0].name, amount: d.lines[0].amount }]
                : [
                    { label: d.title, title: true as const },
                    ...d.lines.map((l) => ({ label: l.name, amount: l.amount })),
                    { label: `مجموع ${d.title}`, amount: d.total, strong: true },
                  ]
            ),
            { label: 'مجموع الالتزامات', amount: result.totalLiabilities, strong: true },
            { label: 'حقوق الملكية', title: true },
            { label: 'رأس المال في بداية المدة', amount: result.capital },
            { label: profit ? 'صافي الربح' : 'صافي الخسارة', amount: Math.abs(result.netIncome), minus: !profit },
            { label: 'المسحوبات الشخصية', amount: result.drawings, minus: true },
            { label: 'صافي حقوق الملكية', amount: result.equity, strong: true },
            { label: 'إجمالي الالتزامات وحقوق الملكية', amount: result.totalLiabilities + result.equity, strong: true },
          ]}
        />
      </div>
    </>
  );
}

export const BOOK2 = {
  title: 'حل أسئلة كتاب الثقافة المالية توجيهي 2009: الوحدة الثانية',
  description:
    'حل أسئلة الوحدة الثانية من كتاب الثقافة المالية للصف الثاني عشر: أسئلة «أقيّم تعلّمي» للدروس الأربعة واختبار نهاية الوحدة، مع القوائم وقيود الإقفال والنسب.',
  h1: 'حل أسئلة كتاب الثقافة المالية: الوحدة الثانية',
  answer:
    'هنا حل أسئلة «أقيّم تعلّمي» للدروس الأربعة في الوحدة الثانية وحل اختبار نهاية الوحدة، أي الصفحات من 60 إلى 101 في كتاب الفصل الأول، مع القوائم المالية الثلاث وقيود الإقفال وحساب ملخص الدخل والنسب المالية. حل السؤال وحدك أولاً، ثم قارن.',
  faq: [
    {
      q: 'ما الذي تشمله صفحة حلول الوحدة الثانية؟',
      a: 'تشمل حلول أسئلة «أقيّم تعلّمي» لدروس القوائم المالية وإقفال الحسابات والتحليل المالي والنسب المالية، بالإضافة إلى حل أسئلة اختبار نهاية الوحدة الثانية كاملاً.',
    },
    {
      q: 'لماذا ينخفض رأس المال أحياناً مع وجود صافي ربح؟',
      a: 'لأن المسحوبات الشخصية تُطرح في قائمة حقوق الملكية؛ فإذا سحب المالك مبلغاً أكبر من صافي الربح، مثل سؤال مؤسسة العدالة، ينخفض رأس المال في نهاية المدة.',
    },
    {
      q: 'هل تُقرَّب النسب المالية في الكتاب إلى منزلة واحدة أم منزلتين؟',
      a: 'يقرّب الكتاب بعض الأمثلة لمنزلة عشرية واحدة أو عدد صحيح، بينما تعرض حاسبة الموقع منزلتين عشريتين لدقة أكبر، وذكرنا هنا النتيجتين لتتأكد من حلك.',
    },
  ] as QA[],
};

export function BookAnswers2View({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const explain = (slug: string, name: string, page: string) => (
    <p>
      الأسئلة في {page} من الكتاب. الشرح: <a href={`${root}lessons/${slug}/`}>{name}</a>
    </p>
  );

  const adala = build(ADALA_ROWS);
  const amal = build(AMAL_ROWS);

  const closingRevenue = UNIT2_CLOSING_TXNS[0].debit[0].amount;
  const closingExpense = UNIT2_CLOSING_TXNS[1].credit[0].amount;
  const closingProfit = closingRevenue - closingExpense;
  const closingDrawings = UNIT2_CLOSING_TXNS[3].credit[0].amount;
  const newCapital = UNIT2_CLOSING_CAPITAL + closingProfit - closingDrawings;

  const ufuqTotalRev = UFUQ.revenues.reduce((s, r) => s + r.amount, 0);
  const ufuqTotalExp = UFUQ.expenses.reduce((s, e) => s + e.amount, 0);
  const ufuqNi = ufuqTotalRev - ufuqTotalExp;
  const ufuqEq = UFUQ.capital + UFUQ.retainedEarnings + ufuqNi;

  const petraMeta: Record<string, { law: string; sub: string; oneDec: string }> = {
    current: { law: 'الأصول المتداولة ÷ الالتزامات المتداولة', sub: '35,300 ÷ 3,700', oneDec: '9.5 مرة' },
    npm: { law: '(صافي الربح ÷ الإيرادات) × 100%', sub: '(15,000 ÷ 95,000) × 100%', oneDec: '15.8%' },
    roa: { law: '(صافي الربح ÷ إجمالي الأصول) × 100%', sub: '(15,000 ÷ 53,300) × 100%', oneDec: '28.1%' },
    roe: { law: '(صافي الربح ÷ حقوق الملكية) × 100%', sub: '(15,000 ÷ 37,600) × 100%', oneDec: '39.9%' },
  };
  const petraRows = computeRatios(PETRA_RATIOS)
    .filter((r) => r.def.id in petraMeta && r.value !== undefined)
    .map((r, i) => {
      const m = petraMeta[r.def.id];
      return [
        `${i + 1}. ${r.def.name}`,
        m.law,
        <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>
          {m.sub}
        </bdi>,
        <strong>{show(r.value!, r.def.percent)}</strong>,
        m.oneDec,
        r.def.read(r.value!),
      ];
    });

  return (
    <Shell
      ctx={ctx}
      parents={[GUIDE_CRUMB]}
      crumb="حل أسئلة الوحدة الثانية"
      h1={BOOK2.h1}
      answer={BOOK2.answer}
      byline={
        <>
          إعداد موقع <a href={`${root}about/`}>{TEACHER_INFO.name}</a> • الثقافة المالية، الصف الثاني عشر، الفصل الأول •
        </>
      }
    >
      <p className="doc-gap">
        نص الأسئلة هنا مختصر. افتح <Ext href={OFFICIAL.semester1}>كتاب الفصل الأول (PDF)</Ext> على رقم الصفحة لتقرأ السؤال
        كاملاً.
      </p>

      <h2 id="financial-statements">حل أسئلة الدرس الأول: القوائم المالية (صفحة 71 و72)</h2>
      {explain('financial-statements', 'القوائم المالية', 'صفحة 71 و72')}
      <h3 className="doc-gap">السؤال الأول: القوائم المالية الثلاث لمؤسسة العدالة</h3>
      <StatementSuite company="مؤسسة العدالة" periodLabel="عن المدة المنتهية بتاريخ 2024/12/31" bsDateLabel="في 2024/12/31" result={adala} />
      <p>
        لاحظ أن المسحوبات الشخصية ({fmt(adala.drawings)} دينار) أكبر من صافي الربح ({fmt(adala.netIncome)} دينار)، لذا
        هبط رأس المال من {fmt(adala.capital)} إلى {fmt(adala.equity)} دينار؛ وهذا طبيعي محاسبياً عندما يسحب المالك أكثر من
        ربح السنة. يتساوى جانبا المركز المالي عند {fmt(adala.totalAssets)} دينار.
      </p>
      <h3 className="doc-gap">السؤال الثاني: اختيار من متعدد</h3>
      <Answers items={UNIT2_MCQ.l1} />

      <h2 id="closing-accounts">حل أسئلة الدرس الثاني: إقفال الحسابات (صفحة 79)</h2>
      {explain('closing-accounts', 'إقفال الحسابات', 'صفحة 79')}
      <h3 className="doc-gap">السؤال الأول: قيود الإقفال وتحديد رأس المال الجديد</h3>
      <Entries txns={UNIT2_CLOSING_TXNS} />
      <LedgerPage account="ملخص الدخل" txns={UNIT2_CLOSING_TXNS} periodEnd="نهاية المدة" nextPeriod="المدة التالية" />
      <p>
        رأس المال الجديد:{' '}
        <bdi dir="ltr" style={{ whiteSpace: 'nowrap' }}>
          {`${fmt(UNIT2_CLOSING_CAPITAL)} + ${fmt(closingProfit)} − ${fmt(closingDrawings)} = ${fmt(newCapital)}`}
        </bdi>{' '}
        <strong>دينار</strong>. (أُقفل حساب ملخص الدخل ورصيده صفر لأن مجموع مدينه يساوي مجموع دائنه عند {fmt(closingRevenue)} دينار).
      </p>
      <h3 className="doc-gap">السؤال الثاني: خطوات إقفال الحسابات بالتسلسل</h3>
      <ol>
        <li>
          <strong>إقفال حسابات الإيرادات:</strong> تُجعل الإيرادات مدينة وحساب ملخص الدخل دائناً (من حـ/ الإيرادات إلى حـ/
          ملخص الدخل).
        </li>
        <li>
          <strong>إقفال حسابات المصروفات:</strong> يُجعل حساب ملخص الدخل مديناً والمصروفات دائنة (من حـ/ ملخص الدخل إلى حـ/
          المصروفات).
        </li>
        <li>
          <strong>تحديد صافي الربح أو الخسارة:</strong> مقارنة مجموع الإيرادات والمصروفات في حساب ملخص الدخل؛ فإن زادت
          الإيرادات فربح، وإن زادت المصروفات فخسارة.
        </li>
        <li>
          <strong>إقفال ملخص الدخل في رأس المال:</strong> في حالة الربح من حـ/ ملخص الدخل إلى حـ/ رأس المال، وفي حالة
          الخسارة من حـ/ رأس المال إلى حـ/ ملخص الدخل.
        </li>
        <li>
          <strong>إقفال المسحوبات الشخصية (إن وُجدت):</strong> من حـ/ رأس المال إلى حـ/ المسحوبات الشخصية.
        </li>
      </ol>
      <h3 className="doc-gap">السؤال الثالث: اختيار من متعدد</h3>
      <Answers items={UNIT2_MCQ.l2} />

      <h2 id="financial-analysis">حل أسئلة الدرس الثالث: التحليل المالي (صفحة 83)</h2>
      {explain('financial-analysis', 'التحليل المالي', 'صفحة 83')}
      <h3 className="doc-gap">السؤال الأول: تعريف التحليل المالي</h3>
      <p>
        عملية تقييم الأداء المالي للمؤسسة بدراسة بياناتها ومعلوماتها المالية (مثل الميزانية العمومية، وقائمة الدخل، وقائمة
        التدفقات النقدية) وتحليل العلاقات المالية بين عناصرها المختلفة؛ لفهم مستوى الأداء وتقييم الكفاءة التشغيلية والربحية،
        وتحديد نقاط القوة والضعف، واتخاذ قرارات اقتصادية صائبة (صفحة 80).
      </p>
      <h3 className="doc-gap">السؤال الثاني: تفسير عبارة «التحليل المالي يعزّز الشفافية داخل المؤسسة»</h3>
      <p>
        لأنه يوفّر بيانات مالية دقيقة وموثوقة تُقدّم للمُلّاك والمستثمرين والمساهمين صورة واضحة عن كيفية استخدام الأموال
        ومستوى الأداء ونقاط القوة والضعف، مما يرفع الثقة ويدعم المساءلة (صفحة 82).
      </p>
      <h3 className="doc-gap">السؤال الثالث: اختيار من متعدد</h3>
      <Answers items={UNIT2_MCQ.l3} />

      <h2 id="financial-ratios">حل أسئلة الدرس الرابع: التحليل المالي والنسب (صفحة 95)</h2>
      {explain('financial-ratios', 'النسب المالية', 'صفحة 95')}
      <h3 className="doc-gap">السؤال الأول: المقصود بالنسب المالية</h3>
      <p>
        أساليب تحليلية تُستخدم في تقييم أداء المؤسسات استناداً إلى بيانات القوائم المالية؛ إذ تربط بين بنودها بعلاقات رقمية
        توضّح الوضع المالي بدقة وتساعد على اتخاذ قرارات سليمة (صفحة 84).
      </p>
      <h3 className="doc-gap">السؤال الثاني: أهمية نسبة العائد على حقوق الملكية للمستثمرين</h3>
      <p>
        لأنها تقيس قدرة الشركة على تحقيق الأرباح مقارنة بأموال الملاك والمساهمين، فهي تمثّل العائد الذي يحصل عليه
        المستثمرون لقاء استثماراتهم في الشركة، وكلما ارتفعت زادت جاذبية الاستثمار (صفحة 89).
      </p>
      <h3 className="doc-gap">السؤال الثالث: تعليل قدرة النسب المالية على كشف الوضع المالي الحقيقي</h3>
      <p>
        لأنها تحوّل الأرقام المجردة في القوائم إلى مؤشرات واضحة تقيس السيولة والربحية والمديونية، فتكشف نقاط القوة والضعف
        وتتيح مقارنة الأداء زمنياً ومع شركات القطاع لاتخاذ قرارات مبنية على بيانات صحيحة (صفحة 84).
      </p>
      <h3 className="doc-gap">السؤال الرابع: اختيار من متعدد</h3>
      <Answers items={UNIT2_MCQ.l4} />

      <h2 id="unit-test">حل اختبار نهاية الوحدة الثانية (صفحة 96–101)</h2>
      <h3 className="doc-gap">السؤال الأول: قائمتا الدخل والمركز المالي لمؤسسة الأفق (صفحة 96)</h3>
      <Statement
        caption={`أ- قائمة الدخل ل${UFUQ.company} (بالدينار)`}
        rows={[
          { label: 'الإيرادات', title: true },
          ...UFUQ.revenues.map((r) => ({ label: r.name, amount: r.amount })),
          { label: 'إجمالي الإيرادات', amount: ufuqTotalRev, strong: true },
          { label: 'المصروفات', title: true },
          ...UFUQ.expenses.map((e) => ({ label: e.name, amount: e.amount })),
          { label: 'إجمالي المصروفات', amount: ufuqTotalExp, minus: true, strong: true },
          { label: 'صافي الربح', amount: ufuqNi, strong: true },
        ]}
      />
      <div className="doc-t">
        <Statement
          caption={`ب- قائمة المركز المالي ل${UFUQ.company} — الأصول`}
          rows={[
            { label: 'أصول المؤسسة', amount: UFUQ.assets },
            { label: 'إجمالي الأصول', amount: UFUQ.assets, strong: true },
          ]}
        />
        <Statement
          caption={`ب- قائمة المركز المالي ل${UFUQ.company} — الالتزامات وحقوق الملكية`}
          rows={[
            { label: 'الالتزامات (غير مذكورة في السؤال)', amount: 0 },
            { label: 'رأس المال في بداية السنة المالية', amount: UFUQ.capital },
            { label: 'الأرباح المحتجزة', amount: UFUQ.retainedEarnings },
            { label: 'صافي الربح', amount: ufuqNi },
            { label: 'إجمالي حقوق الملكية', amount: ufuqEq, strong: true },
            { label: 'إجمالي الالتزامات وحقوق الملكية', amount: ufuqEq, strong: true },
          ]}
        />
      </div>
      <p>
        لم يذكر السؤال التزامات ولا تفاصيل للأصول، وبإضافة صافي الربح ({fmt(ufuqNi)}) إلى الأرباح المحتجزة السابقة (
        {fmt(UFUQ.retainedEarnings)}) ورأس المال ({fmt(UFUQ.capital)}) يتساوى الطرفان عند {fmt(ufuqEq)} دينار.
      </p>

      <h3 className="doc-gap">السؤال الثاني: القوائم المالية الثلاث لمؤسسة الأمل للطباعة والنشر (صفحة 96)</h3>
      <StatementSuite company="مؤسسة الأمل للطباعة والنشر" result={amal} />
      <p>
        صافي الربح {fmt(amal.netIncome)} دينار، وصافي حقوق الملكية {fmt(amal.equity)} دينار، ويتوازن المركز المالي عند{' '}
        {fmt(amal.totalAssets)} دينار (<bdi dir="ltr">{`${fmt(amal.totalLiabilities)} + ${fmt(amal.equity)}`}</bdi>).
      </p>

      <h3 className="doc-gap">السؤال الثالث: صح أم خطأ (صفحة 97)</h3>
      <ol>
        {UNIT2_TRUE_FALSE.map((x) => (
          <li key={x.q}>
            {x.q}: <strong>{x.ok ? '✓ (صح)' : '✗ (خطأ)'}.</strong> {x.why}
          </li>
        ))}
      </ol>

      <h3 className="doc-gap">السؤال الرابع: اختيار من متعدد (صفحة 97–99)</h3>
      <Answers items={UNIT2_MCQ.test} />

      <h3 className="doc-gap">السؤال الخامس: النسب المالية لمؤسسة البترا للخدمات السياحية (صفحة 100 و101)</h3>
      <Table
        caption="النسب المالية لمؤسسة البترا في 2023/12/31"
        head={['المطلوب', 'القانون', 'التعويض', 'منزلتان عشريتان', 'منزلة واحدة', 'القراءة']}
        rows={petraRows}
        wide
      />

      <div className="doc-actions">
        <a href={`${root}questions/unit-2/`} className="btn btn-gold">
          أسئلة إضافية على الوحدة الثانية
        </a>
        <a href={`${root}tools/financial-statements/`} className="btn btn-ivory">
          حاسبة القوائم المالية
        </a>
        <a href={`${root}tools/ratios/`} className="btn btn-ivory">
          حاسبة النسب المالية
        </a>
      </div>
      <Faq items={BOOK2.faq} />
    </Shell>
  );
}

export function BookAnswersView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const explain = (slug: string, name: string, page: string) => (
    <p>
      الأسئلة في {page} من الكتاب. الشرح: <a href={`${root}lessons/${slug}/`}>{name}</a>
    </p>
  );
  return (
    <Shell
      ctx={ctx}
      parents={[GUIDE_CRUMB]}
      crumb="حل أسئلة الوحدة الأولى"
      h1={BOOK1.h1}
      answer={BOOK1.answer}
      byline={
        <>
          راجع الحلول <a href={`${root}about/`}>{TEACHER_INFO.name}</a> • الثقافة المالية، الصف الثاني عشر، الفصل الأول •
        </>
      }
    >
      <p className="doc-gap">
        نص الأسئلة هنا مختصر. افتح <Ext href={OFFICIAL.semester1}>كتاب الفصل الأول (PDF)</Ext> على رقم الصفحة لتقرأ السؤال
        كاملاً.
      </p>

      <h2 id="accounting-cycle">حل أسئلة الدرس الأول: الدورة المحاسبية (صفحة 12)</h2>
      {explain('accounting-cycle', 'الدورة المحاسبية', 'صفحة 12')}
      <h3 className="doc-gap">السؤال الأول: أربع جهات تستفيد من المعلومات المحاسبية</h3>
      <ul>
        <li><strong>إدارة الشركة:</strong> تتخذ بناءً عليها القرارات، وتخطط، وتعرف حاجتها إلى السيولة.</li>
        <li><strong>المُلّاك:</strong> يعرفون هل يحقق مشروعهم أرباحاً، وهل تدير الإدارة أموالهم بكفاءة.</li>
        <li><strong>المُقرِضون والدائنون:</strong> يعرفون قدرة الشركة على السداد قبل أن يقرضوها.</li>
        <li><strong>الأجهزة الحكومية:</strong> تستخدمها في الرقابة وتحصيل الضرائب.</li>
      </ul>
      <p>الموظفون جهة خامسة، ويمكن ذكرهم بدل أي جهة منها.</p>
      <h3 className="doc-gap">السؤال الثاني: اختيار من متعدد</h3>
      <Answers items={MCQ.l1} />

      <h2 id="double-entry">حل أسئلة الدرس الثاني: نظرية القيد المزدوج (صفحة 19)</h2>
      {explain('double-entry', 'نظرية القيد المزدوج', 'صفحة 19')}
      <h3 className="doc-gap">السؤال الأول: خصائص نظرية القيد المزدوج</h3>
      <ol>
        <li>لكل عملية مالية طرفان: مدين ودائن.</li>
        <li>مجموع المدين يساوي مجموع الدائن، فتبقى الحسابات متوازنة.</li>
      </ol>
      <h3 className="doc-gap">السؤال الثاني: إكمال الفراغ</h3>
      <ol>
        <li>طرفا كل عملية مالية: <strong>مدين</strong>، والآخر <strong>دائن</strong>.</li>
        <li>زيادة الأصول أو المصروفات تُسجَّل في الحساب <strong>المدين</strong>.</li>
        <li>زيادة الإيرادات أو الالتزامات تُسجَّل في الحساب <strong>الدائن</strong>.</li>
        <li>عند دفع فواتير الخدمات نقداً يزيد حساب <strong>المصروفات</strong>. المصروف زاد فهو مدين، والصندوق نقص فهو دائن.</li>
        <li>عند شراء آلات بشيك يُسجَّل البنك في الحساب <strong>الدائن</strong>، لأنه أصل ونقص.</li>
      </ol>
      <h3 className="doc-gap">السؤال الثالث: اختيار من متعدد</h3>
      <Answers items={MCQ.l2} />

      <h2 id="journal-entries">حل أسئلة الدرس الثالث: القيود المحاسبية (صفحة 27 و28)</h2>
      {explain('journal-entries', 'القيود المحاسبية', 'صفحة 27 و28')}
      <h3 className="doc-gap">السؤال الأول: إكمال الفراغ</h3>
      <ol>
        <li>حسابات الأصول والالتزامات وحقوق الملكية هي الحسابات <strong>الحقيقية</strong>.</li>
        <li>حسابات الإيرادات والمصروفات هي الحسابات <strong>الاسمية</strong>.</li>
        <li>القيد الذي فيه أكثر من حساب مدين أو دائن هو القيد <strong>المركّب</strong>.</li>
      </ol>
      <h3 className="doc-gap">السؤال الثاني: شركة الاتحاد للخدمات الاستشارية</h3>
      <Table
        caption="تحليل العمليات المالية"
        head={['العملية', 'الطرف المدين', 'الطرف الدائن']}
        rows={[
          ['1', 'البنك: أصل زاد', 'رأس المال: حقوق ملكية زادت'],
          ['2', 'مصروف الإيجار: مصروف زاد', 'البنك: أصل نقص'],
          ['3', 'الأثاث: أصل زاد', 'الدائنون: التزام زاد'],
          ['4', 'البنك: أصل زاد', 'الإيرادات: إيراد زاد'],
          ['5', 'مصروف الماء ومصروف الكهرباء: مصروفان زادا', 'البنك: أصل نقص'],
          ['6', 'مصروف الرواتب: مصروف زاد', 'البنك: أصل نقص'],
        ]}
      />
      <Entries txns={UNION} />
      <p>القيد 5 مركّب، لأن فيه مصروفين مدينين: 150 + 250 = 400 دينار.</p>
      <h3 className="doc-gap">السؤال الثالث: اختيار من متعدد</h3>
      <Answers items={MCQ.l3} />

      <h2 id="general-journal">حل أسئلة الدرس الرابع: دفتر اليومية (صفحة 34)</h2>
      {explain('general-journal', 'دفتر اليومية', 'صفحة 34')}
      <h3 className="doc-gap">السؤال الأول: شروط التسجيل في دفتر اليومية</h3>
      <ol>
        <li>التسجيل بحسب تاريخ وقوع العمليات.</li>
        <li>استخدام القيد المزدوج: مدين ودائن.</li>
        <li>اختيار الحسابات الصحيحة لكل عملية.</li>
        <li>ترقيم القيود بالتسلسل دون فجوات.</li>
        <li>كتابة وصف مختصر وواضح لكل قيد.</li>
        <li>التحقق من تساوي المدين والدائن.</li>
        <li>الشفافية والدقة في التسجيل.</li>
      </ol>
      <h3 className="doc-gap">السؤال الثاني: مؤسسة التقنيات الذكية</h3>
      <Entries txns={SMART} />
      <p>في القيد 2 دُفع نصف المبلغ نقداً: 22,000 × 50% = 11,000 دينار. وفي القيد 4 سُجّل الشيك المقبوض في البنك.</p>
      <h3 className="doc-gap">السؤال الثالث: اختيار من متعدد</h3>
      <Answers items={MCQ.l4} />

      <h2 id="ledger">حل أسئلة الدرس الخامس: دفتر الأستاذ (صفحة 45)</h2>
      {explain('ledger', 'دفتر الأستاذ', 'صفحة 45')}
      <h3 className="doc-gap">السؤال الأول، الفرع 1: خطوات الترصيد</h3>
      <ol>
        <li>نجمع طرفي الحساب، ونحدد الطرف صاحب المجموع الأكبر.</li>
        <li>نكتب المجموع الأكبر في خانة المجموع للطرفين.</li>
        <li>نستخرج الفرق، وهو الرصيد، ونكتبه في الجانب الأصغر.</li>
      </ol>
      <h3 className="doc-gap">السؤال الأول، الفرع 2: لماذا تُعد صفحة الأستاذ تلخيصاً للحساب؟</h3>
      <p>
        لأنها تجمع في مكان واحد كل ما زاد الحساب وما أنقصه من عمليات متفرقة في اليومية، ثم يعطينا الترصيد نتيجة واحدة هي
        رصيد الحساب.
      </p>
      <h3 className="doc-gap">السؤال الثاني: اختيار من متعدد</h3>
      <Answers items={MCQ.l5} />

      <h2 id="trial-balance">حل أسئلة الدرس السادس: ميزان المراجعة (صفحة 54 و55)</h2>
      {explain('trial-balance', 'ميزان المراجعة', 'صفحة 54 و55')}
      <h3 className="doc-gap">السؤال الأول: أسئلة على الميزان المعطى في الكتاب</h3>
      <ol>
        <li>
          المصروفات: الصيانة 400 + الرواتب 14,300 = <strong>14,700 دينار</strong>. الإيرادات: <strong>12,000 دينار</strong>.
        </li>
        <li>
          تساوي المجموعين (88,400) يعني أن مجموع الأرصدة المدينة يساوي مجموع الأرصدة الدائنة، فالميزان متوازن. وهذا دليل
          أولي على صحة العمل، لكنه لا يضمن خلوّ الدفاتر من كل خطأ.
        </li>
        <li>
          الأصول: السيارات 20,000، والأثاث 2,000، والمباني 45,000، والآلات والمعدات 1,000، ومؤسسة طارق (مدينون) 5,000،
          والبنك 700، ومجموعها <strong>73,700 دينار</strong>. أرصدتها مدينة لأن الأصول تزيد في المدين وتنقص في الدائن.
        </li>
        <li>تظهر الإيرادات في الجانب الدائن لأن طبيعتها دائنة، وهي تزيد حقوق الملكية.</li>
        <li>مؤسسة طارق عميل مدين لنا بمبلغ 5,000 دينار، أي إن المبلغ حق للمؤسسة وأصل من أصولها.</li>
        <li>
          زيادة الإيرادات 5,000 دينار تُسجَّل في الجانب <strong>الدائن</strong>، فتصبح 17,000 دينار. ويُسجَّل المبلغ نفسه في
          المدين، مثل البنك أو الصندوق أو المدينين، فيصبح المجموع في الطرفين <strong>93,400 دينار</strong> ويبقى الميزان
          متوازناً.
        </li>
        <li>
          عند إضافة معدات بقيمة 10,000 دينار يزيد حساب الآلات والمعدات في الجانب <strong>المدين</strong> ليصبح 11,000 دينار.
          إذا كان الشراء بالآجل أو زيادة في رأس المال، يصبح المجموع <strong>98,400 دينار</strong> في الطرفين. وإذا دُفع
          الثمن من نقد موجود، يزيد أصل وينقص أصل ويبقى المجموع كما هو.
        </li>
      </ol>
      <h3 className="doc-gap">السؤال الثاني: اختيار من متعدد</h3>
      <Answers items={MCQ.l6} />

      <h2 id="unit-test">حل اختبار نهاية الوحدة الأولى (صفحة 56 و57)</h2>
      <h3 className="doc-gap">السؤال الأول: ميزان مراجعة بالأرصدة</h3>
      <Trial
        caption="ميزان المراجعة بالأرصدة"
        rows={[
          ['الصندوق', 8000],
          ['البنك', 20000],
          ['الدائنون', -5000],
          ['رأس المال', -23000],
        ]}
      />
      <p>مجموع المدين 28,000 يساوي مجموع الدائن 28,000، فالميزان متوازن.</p>

      <h3 className="doc-gap">السؤال الثاني: قيود مؤسسة النجاح لخدمات التأمين</h3>
      <Entries txns={NAJAH} />
      <h3 className="doc-gap">السؤال الثاني: الترحيل والترصيد في دفتر الأستاذ</h3>
      <Ledgers txns={NAJAH} periodEnd="2024/2/29" nextPeriod="2024/3/1" />
      <p>للتأكد: مجموع الأرصدة المدينة 46,000 دينار، ومجموع الأرصدة الدائنة 46,000 دينار.</p>

      <h3 className="doc-gap">السؤال الثالث: قيود مؤسسة النور</h3>
      <Entries txns={NOOR} />
      <h3 className="doc-gap">السؤال الثالث: الترحيل والترصيد في دفتر الأستاذ</h3>
      <Ledgers txns={NOOR} periodEnd="2024/1/31" nextPeriod="2024/2/1" />
      <h3 className="doc-gap">السؤال الثالث: ميزان المراجعة بالأرصدة</h3>
      <Trial caption="ميزان المراجعة بالأرصدة لمؤسسة النور" rows={trialBalance(NOOR).rows.map((r) => [r.account, r.balance])} />
      <p>حساب مفروشات النور لا يظهر في الميزان لأنه مقفل ورصيده صفر.</p>
      <h3 className="doc-gap">السؤال الرابع: اختيار من متعدد</h3>
      <Answers items={MCQ.test} />

      <div className="doc-actions">
        <a href={`${root}questions/unit-1/`} className="btn btn-gold">
          أسئلة إضافية على الوحدة الأولى
        </a>
        <a href={`${root}tools/journal-entry/`} className="btn btn-ivory">
          مدرّب القيود المحاسبية
        </a>
      </div>
      <Faq items={BOOK1.faq} />
    </Shell>
  );
}
