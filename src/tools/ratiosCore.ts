/** حساب النسب الست في كتاب الطالب. بلا اعتماد على المتصفح حتى يُختبر وحده */
export interface RatioInput {
  currentAssets?: number;
  currentLiabilities?: number;
  totalAssets?: number;
  totalDebt?: number;
  equity?: number;
  revenue?: number;
  netIncome?: number;
}

export type Field = keyof RatioInput;

export const FIELDS: { key: Field; label: string; hint: string }[] = [
  { key: 'currentAssets', label: 'الأصول المتداولة', hint: 'الصندوق والبنك والمدينون وأوراق القبض' },
  { key: 'currentLiabilities', label: 'الالتزامات المتداولة', hint: 'ما يستحق خلال سنة' },
  { key: 'totalAssets', label: 'إجمالي الأصول', hint: 'المتداولة والثابتة وغير الملموسة' },
  { key: 'totalDebt', label: 'إجمالي الديون (الالتزامات)', hint: 'المتداولة وغير المتداولة' },
  { key: 'equity', label: 'حقوق الملكية', hint: 'من قائمة المركز المالي' },
  { key: 'revenue', label: 'الإيرادات', hint: 'من قائمة الدخل' },
  { key: 'netIncome', label: 'صافي الربح', hint: 'اكتبه بإشارة سالبة إذا كانت النتيجة خسارة' },
];

export interface RatioDef {
  id: string;
  name: string;
  group: 'السيولة' | 'الربحية' | 'المديونية';
  top: Field;
  bottom: Field;
  percent: boolean;
  /** معنى النتيجة بجملة واحدة */
  read: (value: number) => string;
}

const money = (v: number) => {
  const n = Math.abs(Math.round(v * 100) / 100);
  return n.toLocaleString('en-US');
};

export const RATIOS: RatioDef[] = [
  {
    id: 'current',
    name: 'نسبة التداول',
    group: 'السيولة',
    top: 'currentAssets',
    bottom: 'currentLiabilities',
    percent: false,
    read: (v) =>
      `مقابل كل دينار التزامات متداولة ${money(v)} دينار أصول متداولة. ` +
      (v < 1
        ? 'أقل من 1، فقد تواجه الشركة صعوبة في السداد القريب.'
        : v < 2
          ? 'تغطي الالتزامات، لكنها أقل من المتعارف عليه وهو 2 إلى 1.'
          : 'عند المتعارف عليه (2 إلى 1) أو أعلى منه، فالسيولة جيدة.'),
  },
  {
    id: 'npm',
    name: 'هامش صافي الربح',
    group: 'الربحية',
    top: 'netIncome',
    bottom: 'revenue',
    percent: true,
    read: (v) =>
      v < 0 ? `كل 100 دينار إيرادات انتهت بخسارة ${money(v)} دينار.` : `من كل 100 دينار إيرادات بقي ${money(v)} دينار ربحاً.`,
  },
  {
    id: 'roa',
    name: 'العائد على الأصول',
    group: 'الربحية',
    top: 'netIncome',
    bottom: 'totalAssets',
    percent: true,
    read: (v) =>
      v < 0 ? `كل 100 دينار أصول قابلتها خسارة ${money(v)} دينار.` : `كل 100 دينار أصول حققت ${money(v)} دينار ربحاً.`,
  },
  {
    id: 'roe',
    name: 'العائد على حقوق الملكية',
    group: 'الربحية',
    top: 'netIncome',
    bottom: 'equity',
    percent: true,
    read: (v) =>
      v < 0
        ? `كل 100 دينار من أموال الملاك خسرت ${money(v)} دينار.`
        : `كل 100 دينار من أموال الملاك حققت ${money(v)} دينار ربحاً.`,
  },
  {
    id: 'de',
    name: 'نسبة الديون إلى حقوق الملكية',
    group: 'المديونية',
    top: 'totalDebt',
    bottom: 'equity',
    percent: true,
    read: (v) =>
      `مقابل كل 100 دينار من أموال الملاك ${money(v)} دينار ديون. ` +
      (v > 100 ? 'الشركة تعتمد على الديون أكثر من أموال ملاكها، فالمخاطر أعلى.' : 'أموال الملاك تغطي الديون.'),
  },
  {
    id: 'da',
    name: 'نسبة الديون إلى الأصول',
    group: 'المديونية',
    top: 'totalDebt',
    bottom: 'totalAssets',
    percent: true,
    read: (v) => `${money(v)}% من الأصول ممولة بالديون، والباقي بأموال الملاك.`,
  },
];

export const labelOf = (key: Field) => FIELDS.find((f) => f.key === key)!.label;

/** تقريب إلى منزلتين، وتُحذف الأصفار الزائدة */
export const show = (value: number, percent: boolean) => {
  const n = Math.round(value * 100) / 100;
  return percent ? `${n.toLocaleString('en-US')}%` : `${n.toLocaleString('en-US')} مرة`;
};

export interface RatioResult {
  def: RatioDef;
  /** غير موجودة إذا نقص أحد الرقمين أو كان المقام صفراً أو سالباً */
  value?: number;
  missing: Field[];
}

export function computeRatios(input: RatioInput): RatioResult[] {
  return RATIOS.map((def) => {
    const top = input[def.top];
    const bottom = input[def.bottom];
    const missing = [def.top, def.bottom].filter((k) => input[k] === undefined || Number.isNaN(input[k]));
    if (missing.length || top === undefined || bottom === undefined || bottom <= 0) return { def, missing };
    return { def, missing, value: (top / bottom) * (def.percent ? 100 : 1) };
  });
}

/** يكتشف أرقاماً لا يمكن أن تجتمع، حتى لا يحصل الطالب على نسب خاطئة */
export function conflicts(i: RatioInput): string[] {
  const out: string[] = [];
  const has = (...k: Field[]) => k.every((x) => i[x] !== undefined && !Number.isNaN(i[x]));
  if (has('currentAssets', 'totalAssets') && i.currentAssets! > i.totalAssets!)
    out.push('الأصول المتداولة أكبر من إجمالي الأصول. راجع الرقمين.');
  if (has('currentLiabilities', 'totalDebt') && i.currentLiabilities! > i.totalDebt!)
    out.push('الالتزامات المتداولة أكبر من إجمالي الديون. راجع الرقمين.');
  if (has('totalAssets', 'totalDebt', 'equity') && Math.abs(i.totalAssets! - i.totalDebt! - i.equity!) > 0.01)
    out.push('إجمالي الأصول لا يساوي الديون مع حقوق الملكية، فالمركز المالي غير متوازن.');
  if (has('netIncome', 'revenue') && i.netIncome! > i.revenue!) out.push('صافي الربح أكبر من الإيرادات. راجع الرقمين.');
  return out;
}
