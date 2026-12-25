export type UnitNo = 1 | 2 | 3;

export interface LessonMeta {
  slug: string;
  /** مفتاح يربط الدرس بأوراق العمل والامتحانات والفيديوهات */
  key: string;
  unit: UnitNo;
  ordinal: string;
  name: string;
  teaser: string;
}

export interface UnitMeta {
  no: UnitNo;
  ordinal: string;
  name: string;
  short: string;
}

/** وحدات الفصل الأول كما في كتاب الطالب (الطبعة الثانية) */
export const UNITS: UnitMeta[] = [
  { no: 1, ordinal: 'الوحدة الأولى', name: 'الدورة المحاسبية في المؤسسات الخدمية', short: 'الدورة المحاسبية' },
  { no: 2, ordinal: 'الوحدة الثانية', name: 'القوائم المالية والتحليل المالي', short: 'القوائم والتحليل المالي' },
  { no: 3, ordinal: 'الوحدة الثالثة', name: 'القطاع المالي', short: 'القطاع المالي' },
];

/** فهرس صفحات الشرح: تستخدمه الصفحة الرئيسية وصفحات الدروس وخريطة الموقع */
export const LESSON_INDEX: LessonMeta[] = [
  {
    slug: 'accounting-cycle',
    key: 'l1',
    unit: 1,
    ordinal: 'الدرس الأول',
    name: 'الدورة المحاسبية',
    teaser: 'المفهوم، والمراحل الست بالترتيب، ومن يستفيد من المعلومات المحاسبية.',
  },
  {
    slug: 'double-entry',
    key: 'l2',
    unit: 1,
    ordinal: 'الدرس الثاني',
    name: 'نظرية القيد المزدوج',
    teaser: 'متى يكون الحساب مديناً ومتى يكون دائناً، مع تحليل ثماني عمليات مالية.',
  },
  {
    slug: 'journal-entries',
    key: 'l3',
    unit: 1,
    ordinal: 'الدرس الثالث',
    name: 'القيود المحاسبية',
    teaser: 'القيد البسيط والمركب، وصيغة «من ح/ إلى ح/»، والحسابات الحقيقية والاسمية.',
  },
  {
    slug: 'general-journal',
    key: 'l4',
    unit: 1,
    ordinal: 'الدرس الرابع',
    name: 'دفتر اليومية',
    teaser: 'بنود صفحة اليومية، وشروط التسجيل، وصفحة يومية كاملة محلولة.',
  },
  {
    slug: 'ledger',
    key: 'l5',
    unit: 1,
    ordinal: 'الدرس الخامس',
    name: 'دفتر الأستاذ',
    teaser: 'الترحيل والترصيد خطوة بخطوة، والرصيد المرحّل والمدوّر.',
  },
  {
    slug: 'trial-balance',
    key: 'l6',
    unit: 1,
    ordinal: 'الدرس السادس',
    name: 'ميزان المراجعة',
    teaser: 'بالمجاميع وبالأرصدة لمثال واحد، وكيف تجد الخطأ إذا لم يتوازن.',
  },
  {
    slug: 'financial-statements',
    key: 'u2l1',
    unit: 2,
    ordinal: 'الدرس الأول',
    name: 'القوائم المالية',
    teaser: 'قائمة الدخل، وقائمة حقوق الملكية، وقائمة المركز المالي من ميزان واحد.',
  },
  {
    slug: 'closing-accounts',
    key: 'u2l2',
    unit: 2,
    ordinal: 'الدرس الثاني',
    name: 'إقفال الحسابات',
    teaser: 'قيود الإقفال الأربعة بالترتيب، في حالة الربح وفي حالة الخسارة.',
  },
  {
    slug: 'financial-analysis',
    key: 'u2l3',
    unit: 2,
    ordinal: 'الدرس الثالث',
    name: 'التحليل المالي',
    teaser: 'الأساليب الثلاثة: النسب والاتجاهات والمقارنة، ومتى يُستخدم كل منها.',
  },
  {
    slug: 'financial-ratios',
    key: 'u2l4',
    unit: 2,
    ordinal: 'الدرس الرابع',
    name: 'النسب المالية',
    teaser: 'ست نسب بقوانينها وتفسيرها: التداول، ونسب الربح الثلاث، ونسبتا المديونية.',
  },
  {
    slug: 'financial-markets',
    key: 'u3l1',
    unit: 3,
    ordinal: 'الدرس الأول',
    name: 'الأسواق المالية',
    teaser: 'سوق المال ورأس المال، والأولية والثانوية، والمشتقات، وبورصة عمّان.',
  },
  {
    slug: 'financial-assets',
    key: 'u3l2',
    unit: 3,
    ordinal: 'الدرس الثاني',
    name: 'الأصول المالية',
    teaser: 'الأنواع الستة، والفرق بين الأسهم والسندات، والمخاطر، وما يحدد السعر.',
  },
  {
    slug: 'central-bank-monetary-policy',
    key: 'u3l3',
    unit: 3,
    ordinal: 'الدرس الثالث',
    name: 'البنك المركزي والسياسة النقدية',
    teaser: 'نشأة البنك المركزي الأردني وأهدافه ومهامه وأدواته الأربع.',
  },
  {
    slug: 'banking-financial-stability',
    key: 'u3l4',
    unit: 3,
    ordinal: 'الدرس الرابع',
    name: 'الاستقرار المصرفي والمالي',
    teaser: 'الفرق بين النوعين، والعوامل والأركان، ودور البنك المركزي الأردني.',
  },
];

export const lessonsOf = (unit: UnitNo) => LESSON_INDEX.filter((l) => l.unit === unit);
export const unitSlug = (unit: UnitNo) => `unit-${unit}`;
