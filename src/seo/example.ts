/**
 * مثال محاسبي واحد متسلسل تُبنى منه جداول الدروس كلها:
 * القيود، اليومية، الأستاذ، ميزان المراجعة، القوائم المالية، الإقفال، والنسب.
 * كل رقم يُحسب من العمليات نفسها، فلا يختلف جدول عن آخر.
 */
export interface Line {
  account: string;
  amount: number;
}

export interface Txn {
  no: number;
  date: string;
  text: string;
  effect: string;
  debit: Line[];
  credit: Line[];
}

export const COMPANY = 'مؤسسة الريشة لخدمات التصميم';
export const PERIOD_END = '2026/1/31';
export const NEXT_PERIOD = '2026/2/1';

export const TXNS: Txn[] = [
  {
    no: 1,
    date: '2026/1/1',
    text: 'بدأت المؤسسة أعمالها برأس مال 20,000 دينار: 15,000 في البنك و5,000 في الصندوق',
    effect: 'أصول زادت (البنك والصندوق) وحقوق ملكية زادت (رأس المال)',
    debit: [
      { account: 'البنك', amount: 15000 },
      { account: 'الصندوق', amount: 5000 },
    ],
    credit: [{ account: 'رأس المال', amount: 20000 }],
  },
  {
    no: 2,
    date: '2026/1/3',
    text: 'اشترت أثاثاً بمبلغ 2,400 دينار بموجب شيك',
    effect: 'أصل زاد (الأثاث) وأصل نقص (البنك)',
    debit: [{ account: 'الأثاث', amount: 2400 }],
    credit: [{ account: 'البنك', amount: 2400 }],
  },
  {
    no: 3,
    date: '2026/1/8',
    text: 'اشترت أجهزة بمبلغ 1,800 دينار بالآجل (على الحساب) من شركة الواحة',
    effect: 'أصل زاد (الأجهزة) والتزام زاد (الدائنون)',
    debit: [{ account: 'الأجهزة', amount: 1800 }],
    credit: [{ account: 'الدائنون', amount: 1800 }],
  },
  {
    no: 4,
    date: '2026/1/12',
    text: 'قدّمت خدمات تصميم لمطعم البيدر بمبلغ 3,000 دينار: قبضت 1,000 نقداً والباقي بالآجل',
    effect: 'أصول زادت (الصندوق والمدينون) وإيرادات زادت',
    debit: [
      { account: 'الصندوق', amount: 1000 },
      { account: 'المدينون', amount: 2000 },
    ],
    credit: [{ account: 'إيرادات الخدمات', amount: 3000 }],
  },
  {
    no: 5,
    date: '2026/1/20',
    text: 'دفعت رواتب الموظفين 900 دينار نقداً',
    effect: 'مصروف زاد (الرواتب) وأصل نقص (الصندوق)',
    debit: [{ account: 'مصروف الرواتب', amount: 900 }],
    credit: [{ account: 'الصندوق', amount: 900 }],
  },
  {
    no: 6,
    date: '2026/1/25',
    text: 'حصّلت 1,200 دينار نقداً من مطعم البيدر',
    effect: 'أصل زاد (الصندوق) وأصل نقص (المدينون)',
    debit: [{ account: 'الصندوق', amount: 1200 }],
    credit: [{ account: 'المدينون', amount: 1200 }],
  },
  {
    no: 7,
    date: '2026/1/28',
    text: 'سدّدت 800 دينار لشركة الواحة بموجب شيك',
    effect: 'التزام نقص (الدائنون) وأصل نقص (البنك)',
    debit: [{ account: 'الدائنون', amount: 800 }],
    credit: [{ account: 'البنك', amount: 800 }],
  },
  {
    no: 8,
    date: '2026/1/30',
    text: 'سحب المالك 300 دينار نقداً لاستخدامه الشخصي',
    effect: 'حقوق ملكية نقصت (المسحوبات الشخصية) وأصل نقص (الصندوق)',
    debit: [{ account: 'المسحوبات الشخصية', amount: 300 }],
    credit: [{ account: 'الصندوق', amount: 300 }],
  },
];

/** تصنيف كل حساب في المثال: يحدد مكانه في القوائم المالية */
export type Kind = 'currentAsset' | 'fixedAsset' | 'liability' | 'capital' | 'drawings' | 'revenue' | 'expense';

export const KIND: Record<string, Kind> = {
  الصندوق: 'currentAsset',
  البنك: 'currentAsset',
  المدينون: 'currentAsset',
  الأثاث: 'fixedAsset',
  الأجهزة: 'fixedAsset',
  الدائنون: 'liability',
  'رأس المال': 'capital',
  'المسحوبات الشخصية': 'drawings',
  'إيرادات الخدمات': 'revenue',
  'مصروف الرواتب': 'expense',
};

const sum = (lines: Line[]) => lines.reduce((total, line) => total + line.amount, 0);

export const fmt = (n: number) => n.toLocaleString('en-US');
/** الأقواس تعني الطرح داخل القوائم المالية */
export const neg = (n: number) => `(${fmt(n)})`;
export const pct = (part: number, whole: number) => {
  const v = Math.round((part / whole) * 1000) / 10;
  return `${v}%`;
};
export const times = (a: number, b: number) => String(Math.round((a / b) * 100) / 100);

export interface LedgerRow {
  no: number;
  date: string;
  counter: string;
  amount: number;
}

export function ledger(account: string, txns: Txn[] = TXNS) {
  const pick = (own: 'debit' | 'credit', other: 'debit' | 'credit'): LedgerRow[] =>
    txns.flatMap((t) =>
      t[own]
        .filter((l) => l.account === account)
        .map((l) => ({
          no: t.no,
          date: t.date,
          counter: t[other].length > 1 ? 'المذكورين' : `ح/ ${t[other][0].account}`,
          amount: l.amount,
        }))
    );
  const debit = pick('debit', 'credit');
  const credit = pick('credit', 'debit');
  const debitTotal = debit.reduce((s, r) => s + r.amount, 0);
  const creditTotal = credit.reduce((s, r) => s + r.amount, 0);
  return { debit, credit, debitTotal, creditTotal, balance: debitTotal - creditTotal };
}

export function trialBalance(txns: Txn[] = TXNS) {
  const accounts = [...new Set(txns.flatMap((t) => [...t.debit, ...t.credit].map((l) => l.account)))];
  const rows = accounts.map((account) => {
    const l = ledger(account, txns);
    return { account, balance: l.balance, debit: l.debitTotal, credit: l.creditTotal };
  });
  return {
    rows,
    debitTotal: rows.reduce((s, r) => s + Math.max(r.balance, 0), 0),
    creditTotal: rows.reduce((s, r) => s + Math.max(-r.balance, 0), 0),
    debitSum: rows.reduce((s, r) => s + r.debit, 0),
    creditSum: rows.reduce((s, r) => s + r.credit, 0),
  };
}

/** القوائم المالية الثلاث مستخرجة من ميزان المراجعة */
export function statements() {
  const pick = (kind: Kind) =>
    trialBalance()
      .rows.filter((r) => KIND[r.account] === kind)
      .map((r) => ({ account: r.account, amount: Math.abs(r.balance) }));
  const revenues = pick('revenue');
  const expenses = pick('expense');
  const currentAssets = pick('currentAsset');
  const fixedAssets = pick('fixedAsset');
  const liabilities = pick('liability');
  const capital = sum(pick('capital'));
  const drawings = sum(pick('drawings'));
  const totalRevenue = sum(revenues);
  const totalExpense = sum(expenses);
  const netIncome = totalRevenue - totalExpense;
  const equity = capital + netIncome - drawings;
  const totalCurrent = sum(currentAssets);
  const totalFixed = sum(fixedAssets);
  const totalAssets = totalCurrent + totalFixed;
  const totalLiabilities = sum(liabilities);
  return {
    revenues,
    expenses,
    currentAssets,
    fixedAssets,
    liabilities,
    capital,
    drawings,
    totalRevenue,
    totalExpense,
    netIncome,
    equity,
    totalCurrent,
    totalFixed,
    totalAssets,
    totalLiabilities,
  };
}

/** قيود الإقفال بالترتيب */
export function closingEntries() {
  const s = statements();
  return [
    {
      title: 'إقفال الإيرادات',
      debit: s.revenues,
      credit: [{ account: 'ملخص الدخل', amount: s.totalRevenue }],
    },
    {
      title: 'إقفال المصروفات',
      debit: [{ account: 'ملخص الدخل', amount: s.totalExpense }],
      credit: s.expenses,
    },
    {
      title: 'إقفال ملخص الدخل (صافي الربح) في رأس المال',
      debit: [{ account: 'ملخص الدخل', amount: s.netIncome }],
      credit: [{ account: 'رأس المال', amount: s.netIncome }],
    },
    {
      title: 'إقفال المسحوبات الشخصية في رأس المال',
      debit: [{ account: 'رأس المال', amount: s.drawings }],
      credit: [{ account: 'المسحوبات الشخصية', amount: s.drawings }],
    },
  ];
}

/** تدريبات مستقلة على القوائم والإقفال: حالة ربح وحالة خسارة */
export interface Practice {
  company: string;
  revenue: Line;
  expenses: Line[];
  capital: number;
  additions: number;
  drawings: number;
}

export const PROFIT_CASE: Practice = {
  company: 'مؤسسة الغدير للصيانة',
  revenue: { account: 'إيرادات الصيانة', amount: 9500 },
  expenses: [
    { account: 'مصروف الرواتب', amount: 4200 },
    { account: 'مصروف الإيجار', amount: 1800 },
    { account: 'مصروف الإعلان', amount: 650 },
    { account: 'مصروف الكهرباء', amount: 350 },
  ],
  capital: 30000,
  additions: 5000,
  drawings: 1500,
};

export const LOSS_CASE: Practice = {
  company: 'مؤسسة الزيتونة للنقل',
  revenue: { account: 'إيرادات النقل', amount: 4000 },
  expenses: [
    { account: 'مصروف الرواتب', amount: 3100 },
    { account: 'مصروف الوقود', amount: 1500 },
  ],
  capital: 10000,
  additions: 0,
  drawings: 400,
};

export function solve(p: Practice) {
  const totalExpense = sum(p.expenses);
  const netIncome = p.revenue.amount - totalExpense;
  return { totalExpense, netIncome, equity: p.capital + p.additions - p.drawings + netIncome };
}

/** نسبة التغير بين سنتين */
export const growth = (before: number, after: number) => pct(after - before, before);

/** مثال ثانٍ لسنتين متتاليتين لحساب النسب والاتجاهات */
export const RATIO_COMPANY = 'شركة السنديان للخدمات';

export interface RatioYear {
  year: number;
  currentAssets: number;
  currentLiabilities: number;
  totalAssets: number;
  totalDebt: number;
  equity: number;
  revenue: number;
  netIncome: number;
}

export const RATIO_YEARS: [RatioYear, RatioYear] = [
  {
    year: 2024,
    currentAssets: 60000,
    currentLiabilities: 40000,
    totalAssets: 200000,
    totalDebt: 80000,
    equity: 120000,
    revenue: 150000,
    netIncome: 18000,
  },
  {
    year: 2025,
    currentAssets: 90000,
    currentLiabilities: 45000,
    totalAssets: 240000,
    totalDebt: 90000,
    equity: 150000,
    revenue: 200000,
    netIncome: 30000,
  },
];

export const ratios = (y: Omit<RatioYear, 'year'>) => ({
  current: times(y.currentAssets, y.currentLiabilities),
  npm: pct(y.netIncome, y.revenue),
  roa: pct(y.netIncome, y.totalAssets),
  roe: pct(y.netIncome, y.equity),
  de: pct(y.totalDebt, y.equity),
  da: pct(y.totalDebt, y.totalAssets),
});

// يوقف البناء إذا اختل توازن أي قيد أو ميزان أو قائمة
for (const t of TXNS) {
  if (sum(t.debit) !== sum(t.credit)) throw new Error(`القيد ${t.no} غير متوازن`);
  for (const l of [...t.debit, ...t.credit]) if (!KIND[l.account]) throw new Error(`حساب بلا تصنيف: ${l.account}`);
}
{
  const tb = trialBalance();
  if (tb.debitTotal !== tb.creditTotal) throw new Error('ميزان المراجعة بالأرصدة غير متوازن');
  if (tb.debitSum !== tb.creditSum) throw new Error('ميزان المراجعة بالمجاميع غير متوازن');
  const s = statements();
  if (s.totalAssets !== s.totalLiabilities + s.equity) throw new Error('قائمة المركز المالي غير متوازنة');
  for (const e of closingEntries()) if (sum(e.debit) !== sum(e.credit)) throw new Error(`قيد إقفال غير متوازن: ${e.title}`);
  for (const y of RATIO_YEARS)
    if (y.totalAssets !== y.totalDebt + y.equity) throw new Error(`مثال النسب غير متوازن لسنة ${y.year}`);
}
