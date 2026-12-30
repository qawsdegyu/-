export type UnitNo = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Semester = 1 | 2;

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
  semester: Semester;
  ordinal: string;
  name: string;
  short: string;
}

/** خطوات الدراسة الظاهرة فوق الدروس في الصفحة الرئيسية */
export const STUDY_HOW = {
  name: 'كيف تدرس الثقافة المالية من هذا الموقع؟',
  steps: ['اختر الفصل', 'افتح الوحدة', 'ادخل الدرس وامشِ على خطواته'],
};

/** وحدات الفصلين كما في كتابي الطالب (الطبعة الثانية) */
export const UNITS: UnitMeta[] = [
  { no: 1, semester: 1, ordinal: 'الوحدة الأولى', name: 'الدورة المحاسبية في المؤسسات الخدمية', short: 'الدورة المحاسبية' },
  { no: 2, semester: 1, ordinal: 'الوحدة الثانية', name: 'القوائم المالية والتحليل المالي', short: 'القوائم والتحليل المالي' },
  { no: 3, semester: 1, ordinal: 'الوحدة الثالثة', name: 'القطاع المالي', short: 'القطاع المالي' },
  { no: 4, semester: 2, ordinal: 'الوحدة الرابعة', name: 'المؤسسات المالية الدولية', short: 'المؤسسات المالية الدولية' },
  { no: 5, semester: 2, ordinal: 'الوحدة الخامسة', name: 'الاستدامة المالية', short: 'الاستدامة المالية' },
  { no: 6, semester: 2, ordinal: 'الوحدة السادسة', name: 'الذكاء الاصطناعي التوليدي في عالم المال والأعمال', short: 'الذكاء الاصطناعي التوليدي' },
  { no: 7, semester: 2, ordinal: 'الوحدة السابعة', name: 'السياسات الاقتصادية وتأثيرها في التنمية والمجتمع', short: 'السياسات الاقتصادية' },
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
  {
    slug: 'international-financial-institutions',
    key: 's2u4l1',
    unit: 4,
    ordinal: 'الدرس الأول',
    name: 'المؤسسات المالية الدولية: نشأتها وأنواعها',
    teaser: 'مؤتمر بريتون وودز وأسباب النشأة، والأنواع الثلاثة بحسب الوظيفة مع مثال على كل نوع.',
  },
  {
    slug: 'international-monetary-fund',
    key: 's2u4l2',
    unit: 4,
    ordinal: 'الدرس الثاني',
    name: 'صندوق النقد الدولي',
    teaser: 'نشأته ومهامه الثلاث وموارده، وأشكال الدعم الأربعة، والمعوقات التي تواجهه.',
  },
  {
    slug: 'world-bank',
    key: 's2u4l3',
    unit: 4,
    ordinal: 'الدرس الثالث',
    name: 'البنك الدولي',
    teaser: 'أهدافه وأشكال تمويله الستة، والفرق بينه وبين صندوق النقد الدولي.',
  },
  {
    slug: 'financial-sustainability',
    key: 's2u5l1',
    unit: 5,
    ordinal: 'الدرس الأول',
    name: 'مقدمة في الاستدامة المالية',
    teaser: 'المفهوم والمستويات الثلاثة، والعناصر الخمسة، والعلاقة بالعدالة بين الأجيال.',
  },
  {
    slug: 'financial-sustainability-challenges',
    key: 's2u5l2',
    unit: 5,
    ordinal: 'الدرس الثاني',
    name: 'الاستدامة المالية: التحديات والحلول',
    teaser: 'تصنيف التحديات إلى داخلية وخارجية، وحل لكل تحدٍ، ودور التكنولوجيا المالية.',
  },
  {
    slug: 'green-economy',
    key: 's2u5l3',
    unit: 5,
    ordinal: 'الدرس الثالث',
    name: 'الاقتصاد الأخضر والاستدامة',
    teaser: 'التمويل الأخضر والسندات الخضراء، والتقارير المستدامة، ومؤشر ESG.',
  },
  {
    slug: 'generative-ai',
    key: 's2u6l1',
    unit: 6,
    ordinal: 'الدرس الأول',
    name: 'الذكاء الاصطناعي التوليدي',
    teaser: 'التعلم العميق، والفرق بين التقليدي والتوليدي، والتحديات التقنية والأخلاقية والاجتماعية.',
  },
  {
    slug: 'generative-ai-in-finance',
    key: 's2u6l2',
    unit: 6,
    ordinal: 'الدرس الثاني',
    name: 'الذكاء الاصطناعي التوليدي وعالم المال',
    teaser: 'تطبيقاته في البنوك، وأساليب الاحتيال الإلكتروني الأربعة، وماذا تفعل إذا تعرضت لها.',
  },
  {
    slug: 'ai-data-privacy',
    key: 's2u6l3',
    unit: 6,
    ordinal: 'الدرس الثالث',
    name: 'الذكاء الاصطناعي التوليدي وخصوصية البيانات',
    teaser: 'المخاطر الأربعة وتقنيات الحماية الأربع، ومثال بالأرقام على الخصوصية التفاضلية.',
  },
  {
    slug: 'ai-business-ethics',
    key: 's2u6l4',
    unit: 6,
    ordinal: 'الدرس الرابع',
    name: 'الذكاء الاصطناعي التوليدي وأخلاقيات الأعمال',
    teaser: 'التحيز، ومسؤوليات المؤسسات والحكومات، والتحديات المستقبلية وحلولها.',
  },
  {
    slug: 'economic-and-fiscal-policy',
    key: 's2u7l1',
    unit: 7,
    ordinal: 'الدرس الأول',
    name: 'مقدمة في السياسات الاقتصادية والسياسة المالية',
    teaser: 'الأهداف والمكونات الأربعة، والضرائب المباشرة وغير المباشرة، وتصنيف النفقات العامة.',
  },
  {
    slug: 'fiscal-policy-effects',
    key: 's2u7l2',
    unit: 7,
    ordinal: 'الدرس الثاني',
    name: 'تأثير السياسة المالية في النشاط الاقتصادي',
    teaser: 'التوسعية وقت الركود والانكماشية وقت التضخم، وأثر الضرائب والدعم في الأسرة.',
  },
  {
    slug: 'monetary-policy-effects',
    key: 's2u7l3',
    unit: 7,
    ordinal: 'الدرس الثالث',
    name: 'السياسة النقدية: أدواتها وتأثيرها',
    teaser: 'كيف تُستخدم كل أداة في الركود وفي التضخم، وأثرها في القروض والبطالة.',
  },
  {
    slug: 'trade-and-industrial-policy',
    key: 's2u7l4',
    unit: 7,
    ordinal: 'الدرس الرابع',
    name: 'السياسة التجارية والسياسة الصناعية',
    teaser: 'التجارة الحرة والحماية، والتعرفة والحصص والإعانات، وأدوات دعم الصناعة الخمس.',
  },
];

export const lessonsOf = (unit: UnitNo) => LESSON_INDEX.filter((l) => l.unit === unit);
export const unitOf = (no: UnitNo) => UNITS.find((u) => u.no === no)!;
export const unitsOf = (semester: Semester) => UNITS.filter((u) => u.semester === semester);
export const SEMESTER_NAME: Record<Semester, string> = { 1: 'الفصل الأول', 2: 'الفصل الثاني' };
