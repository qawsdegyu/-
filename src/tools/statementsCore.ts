/** يبني ميزان المراجعة والقوائم المالية وقيود الإقفال من أرصدة الحسابات. بلا اعتماد على المتصفح حتى يُختبر وحده */
export type Kind =
  | 'currentAsset'
  | 'fixedAsset'
  | 'intangible'
  | 'currentLiability'
  | 'longLiability'
  | 'capital'
  | 'drawings'
  | 'revenue'
  | 'expense';

export interface Row {
  name: string;
  kind: Kind;
  amount: number;
}

export const KINDS: { kind: Kind; label: string; side: 'debit' | 'credit' }[] = [
  { kind: 'currentAsset', label: 'أصل متداول', side: 'debit' },
  { kind: 'fixedAsset', label: 'أصل ثابت', side: 'debit' },
  { kind: 'intangible', label: 'أصل غير ملموس', side: 'debit' },
  { kind: 'currentLiability', label: 'التزام متداول', side: 'credit' },
  { kind: 'longLiability', label: 'التزام غير متداول', side: 'credit' },
  { kind: 'capital', label: 'رأس المال', side: 'credit' },
  { kind: 'drawings', label: 'مسحوبات شخصية', side: 'debit' },
  { kind: 'revenue', label: 'إيراد', side: 'credit' },
  { kind: 'expense', label: 'مصروف', side: 'debit' },
];

export const sideOf = (kind: Kind) => KINDS.find((k) => k.kind === kind)!.side;

/** تخمين نوع الحساب من اسمه حتى لا يختاره الطالب يدوياً كل مرة */
const GUESS: [RegExp, Kind][] = [
  [/مسحوبات/, 'drawings'],
  [/رأس المال|راس المال/, 'capital'],
  [/^مصروف|^مصاريف|رواتب|إيجار|ايجار|كهرباء|إعلان|صيانة/, 'expense'],
  [/^إيراد|^ايراد|إيرادات|ايرادات/, 'revenue'],
  [/أوراق الدفع|اوراق الدفع|دائنون|دائنين/, 'currentLiability'],
  [/قرض|قروض/, 'longLiability'],
  [/صندوق|بنك|مدينون|مدينين|أوراق القبض|اوراق القبض|نقد/, 'currentAsset'],
  [/شهرة|براءة|علامة تجارية/, 'intangible'],
  [/أثاث|اثاث|أجهزة|اجهزة|سيار|مبان|معدات|أراض|اراض|آلات/, 'fixedAsset'],
];
export const guessKind = (name: string): Kind | undefined => GUESS.find(([re]) => re.test(name.trim()))?.[1];

export interface Line {
  name: string;
  amount: number;
}

export interface Closing {
  title: string;
  debit: Line[];
  credit: Line[];
}

export interface Result {
  debitTotal: number;
  creditTotal: number;
  balanced: boolean;
  revenues: Line[];
  expenses: Line[];
  totalRevenue: number;
  totalExpense: number;
  netIncome: number;
  capital: number;
  drawings: number;
  equity: number;
  groups: { title: string; lines: Line[]; total: number }[];
  totalAssets: number;
  debts: { title: string; lines: Line[]; total: number }[];
  totalLiabilities: number;
  closing: Closing[];
}

const sum = (lines: { amount: number }[]) => Math.round(lines.reduce((s, l) => s + l.amount, 0) * 100) / 100;
const near = (a: number, b: number) => Math.abs(a - b) < 0.005;

export function build(rows: Row[]): Result {
  const of = (kind: Kind): Line[] => rows.filter((r) => r.kind === kind).map(({ name, amount }) => ({ name, amount }));
  const debitTotal = sum(rows.filter((r) => sideOf(r.kind) === 'debit'));
  const creditTotal = sum(rows.filter((r) => sideOf(r.kind) === 'credit'));

  const revenues = of('revenue');
  const expenses = of('expense');
  const totalRevenue = sum(revenues);
  const totalExpense = sum(expenses);
  const netIncome = Math.round((totalRevenue - totalExpense) * 100) / 100;
  const capital = sum(of('capital'));
  const drawings = sum(of('drawings'));
  const equity = Math.round((capital + netIncome - drawings) * 100) / 100;

  const group = (title: string, kind: Kind) => ({ title, lines: of(kind), total: sum(of(kind)) });
  const groups = [
    group('الأصول المتداولة', 'currentAsset'),
    group('الأصول الثابتة', 'fixedAsset'),
    group('الأصول غير الملموسة', 'intangible'),
  ].filter((g) => g.lines.length);
  const debts = [
    group('الالتزامات المتداولة', 'currentLiability'),
    group('الالتزامات غير المتداولة', 'longLiability'),
  ].filter((g) => g.lines.length);

  const SUMMARY = 'ملخص الدخل';
  const CAPITAL = 'رأس المال';
  const closing: Closing[] = [];
  if (totalRevenue)
    closing.push({ title: 'إقفال الإيرادات', debit: revenues, credit: [{ name: SUMMARY, amount: totalRevenue }] });
  if (totalExpense)
    closing.push({ title: 'إقفال المصروفات', debit: [{ name: SUMMARY, amount: totalExpense }], credit: expenses });
  if (netIncome > 0)
    closing.push({
      title: 'إقفال صافي الربح في رأس المال',
      debit: [{ name: SUMMARY, amount: netIncome }],
      credit: [{ name: CAPITAL, amount: netIncome }],
    });
  if (netIncome < 0)
    closing.push({
      title: 'إقفال صافي الخسارة في رأس المال',
      debit: [{ name: CAPITAL, amount: -netIncome }],
      credit: [{ name: SUMMARY, amount: -netIncome }],
    });
  if (drawings)
    closing.push({
      title: 'إقفال المسحوبات الشخصية في رأس المال',
      debit: [{ name: CAPITAL, amount: drawings }],
      credit: of('drawings'),
    });

  return {
    debitTotal,
    creditTotal,
    balanced: rows.length > 0 && near(debitTotal, creditTotal),
    revenues,
    expenses,
    totalRevenue,
    totalExpense,
    netIncome,
    capital,
    drawings,
    equity,
    groups,
    totalAssets: sum(groups.map((g) => ({ amount: g.total }))),
    debts,
    totalLiabilities: sum(debts.map((g) => ({ amount: g.total }))),
    closing,
  };
}
