import joData from '../../data/joacademy.json';
import { OFFICIAL } from './official';

export interface WorksheetItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  lessonTag: string;
  lessonKeys: string[];
  unit: string;
  url: string;
}

export interface ExamItem {
  id: string;
  number: string;
  unit: 1 | 2 | 3;
  lessonKeys: string[];
  title: string;
  topic: string;
  url: string;
}

export interface VideoSummaryItem {
  id: string;
  youtubeId: string;
  title: string;
  lessonTag: string;
  lessonKeys: string[];
  description: string;
  thumbnail: string;
  url: string;
}

export interface CourseItem {
  id: string;
  title: string;
  category: '2009' | 'takhassus' | 'takmeeli';
  badge: string;
  duration: string;
  price: string;
  isFree?: boolean;
  isFeatured?: boolean;
  cover: string;
  url: string;
}

export interface SocialChannel {
  id: string;
  name: string;
  handle: string;
  description: string;
  ctaLabel: string;
  url: string;
  brandColor: string;
  accentBg: string;
}

export interface CareerMilestone {
  id: string;
  period: string;
  title: string;
  place: string;
  description: string;
}

export interface MethodologyPillar {
  number: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  category: 'profile' | 'curriculum' | 'bag' | 'enrollment';
  question: string;
  directAnswer: string;
  supportingFact: string;
  /** أين يتأكد القارئ من الإجابة */
  sources: [label: string, href: string][];
}

export interface VerifiedFactRow {
  term: string;
  detail: string;
}

/** أرقام تتغير مع الوقت، ويحدّثها automation/sync-joacademy.mjs من صفحة الأستاذ على جو أكاديمي */
const JO_FOLLOWERS = joData.followers.toLocaleString('en-US');
export const JO_COURSES_COUNT = joData.coursesCount;
const joCourse = (id: string) =>
  (joData.courses as Record<string, { url: string; price?: number; duration: string; growing?: boolean }>)[id];

const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
/** آخر يوم تغيّرت فيه الأسعار أو الأرقام على جو أكاديمي. الأشهر مكتوبة هنا حتى يتطابق نص الخادم مع المتصفح */
const [year, month, day] = joData.checkedOn.split('-').map(Number);
export const JO_UPDATED = { iso: joData.checkedOn, label: `${day} ${MONTHS[month - 1]} ${year}` };

/** 60 ← «60 ديناراً» بحسب قاعدة العدد */
export function jod(n: number) {
  if (n >= 3 && n <= 10) return `${n} دنانير`;
  if (n >= 11 && n <= 99) return `${n} ديناراً`;
  return `${n} دينار`;
}
export const courseUrl = (id: string) => joCourse(id).url;
export const coursePrice = (id: string) => joCourse(id).price ?? 0;
export const courseHours = (id: string) => joCourse(id).duration;

export const TEACHER_INFO = {
  name: 'الأستاذ مختار ياسين',
  shortName: 'مختار ياسين',
  monogram: 'م ي',
  headline: 'أستاذ الثقافة المالية والمحاسبة للتوجيهي',
  role: 'معلم الثقافة المالية',
  nccdRole: 'مدقق منهاج الثقافة المالية في المركز الوطني لتطوير المناهج',
  badge: 'الثقافة المالية • توجيهي 2009',
  experienceYears: 17,
  topRankStudents: '+100',
  fullMarkStudents: '+2,000',
  joAcademyFollowers: `${JO_FOLLOWERS}+`,
  quote:
    '«العلامة الكاملة في الثقافة المالية ليست صدفة؛ بل هي نتيجة فهم عميق للأساس المحاسبي، وتدريب ذكي يربط القاعدة بالتطبيق الوزاري.»',
  bioMain:
    'مسيرة تعليمية رائدة تمتد لـ 17 عاماً في تدريس مبحثي الثقافة المالية والمحاسبة لطلبة التوجيهي في المملكة الأردنية الهاشمية. تنقّل بين أعرق المراكز الثقافية والمدارس الخاصة، ويواصل عطاءه التعليمي عبر منصة جو أكاديمي.',
  bioSecondary:
    'اقترن اسمه سنوياً بقوائم الشرف والتميز؛ حيث خرّج أكثر من 100 طالب من أوائل المملكة، وأكثر من 2,000 طالب وطالبة نالوا العلامة الكاملة في مبحث الثقافة المالية.',
  whatsappDirect: 'https://wa.me/962796169709',
  whatsappCommunity: 'https://chat.whatsapp.com/EpyLgpXVFUH5RlrYobdRd4',
  joAcademyProfile: joData.teacherUrl,
  portraitHero: './images/teacher-portrait.webp',
  portraitJoAcademy: './images/teacher-avatar.webp',
};

export const CAREER_MILESTONES: CareerMilestone[] = [
  {
    id: 'm0',
    period: 'الاعتماد المنهجي الرسمي',
    title: 'مدقق منهاج الثقافة المالية المعتمد',
    place: 'المركز الوطني لتطوير المناهج — المملكة الأردنية الهاشمية',
    description:
      'تدقيق ومراجعة منهاج الثقافة المالية المطور للصف الثاني عشر بما يضمن سلامة المفاهيم المحاسبية والمالية ودقتها وفق الإطار الوطني.',
  },
  {
    id: 'm1',
    period: '١٧ عاماً من الخبرة الميدانية',
    title: 'تأسيس أجيال التوجيهي في كبرى المراكز الثقافية',
    place: 'المراكز الثقافية والتعليمية — عمّان والمحافظات',
    description:
      'خبرة عميقة في تبسيط مفاهيم المحاسبة والعمليات المالية وتحويل المسائل المعقدة إلى خطوات واضحة تناسب مختلف المستويات.',
  },
  {
    id: 'm2',
    period: 'التدريس المدرسي النخبوي',
    title: 'معلم الثقافة المالية والمحاسبة في أبرز المدارس الخاصة',
    place: 'مدارس سكاي الوطنية • مدارس ألفا الدولية • مدارس الشوف الدولية',
    description:
      'قيادة المسار الأكاديمي لطلبة حقل الأعمال وطلبة حقل اللغات والقانون عبر متابعة دقيقة، أوراق عمل نوعية، وتقييم مستمر.',
  },
  {
    id: 'm3',
    period: 'التعليم الرقمي التفاعلي',
    title: 'محاضر معتمد عبر منصة جو أكاديمي',
    place: `منصة جو أكاديمي • +${JO_FOLLOWERS} متابع و${JO_COURSES_COUNT} دورة متخصصة`,
    description:
      'تقديم دورات تأسيسية مجانية، وحصص تفاعلية (6G)، ومسجلة مع امتحانات إلكترونية محوسبة تخدم الطلبة في كل أنحاء المملكة.',
  },
  {
    id: 'm4',
    period: 'حصاد التميز السنوي',
    title: 'صناعة أوائل المملكة والعلامات الكاملة',
    place: '+100 طالب من أوائل المملكة • +2,000 علامة كاملة',
    description:
      'أرقام النتائج بحسب السيرة الذاتية للأستاذ، ومنهجيته تبدأ بفهم الأساس ثم التدريب على نمط الامتحان الوزاري.',
  },
];

export const METHODOLOGY_PILLARS: MethodologyPillar[] = [
  {
    number: '٠١',
    title: 'تأسيس محاسبي متين',
    description: 'بناء الفهم المنطقي للدورة المحاسبية والقيد المزدوج قبل الانتقال للحفظ أو السرعة.',
  },
  {
    number: '٠٢',
    title: 'ربط القاعدة بالتطبيق العملي',
    description: 'تحويل كل درس إلى أمثلة مالية واقعية وتدريبات متدرجة من السهل إلى التحديات الوزارية.',
  },
  {
    number: '٠٣',
    title: 'الحقيبة الإلكترونية الشاملة',
    description: 'ملخصات مرئية مركزة وأوراق عمل مصنفة لكل درس تتيح المراجعة السريعة قبل الامتحان.',
  },
  {
    number: '٠٤',
    title: 'محاكاة الاختبارات المحوسبة',
    description: 'امتحانات إلكترونية لكل درس عبر جو أكاديمي لقياس الإتقان واكتشاف الثغرات فوراً.',
  },
];

export const SCHOOLS = [
  {
    id: 'sky',
    code: '01',
    name: 'مدارس سكاي الوطنية',
    role: 'معلم الثقافة المالية والمحاسبة',
    badge: 'عضو هيئة التدريس',
  },
  {
    id: 'alfa',
    code: '02',
    name: 'مدارس ألفا الدولية',
    role: 'معلم الثقافة المالية والمحاسبة',
    badge: 'عضو هيئة التدريس',
  },
  {
    id: 'chouf',
    code: '03',
    name: 'مدارس الشوف الدولية',
    role: 'معلم الثقافة المالية والمحاسبة',
    badge: 'عضو هيئة التدريس',
  },
];

export const SUBJECT_TRACKS = [
  {
    id: 'financial-literacy',
    title: 'مادة الثقافة المالية',
    audience: 'طلاب حقل الأعمال + طلاب حقل اللغات والقانون',
    description:
      'تغطية شاملة ودقيقة للمنهاج المطور (الصف الثاني عشر)، مصممة لتلائم احتياجات طلبة حقل الأعمال وطلبة حقل اللغات والقانون للوصول إلى العلامة الكاملة.',
    highlights: [
      'مسار مخصص لطلبة حقل الأعمال',
      'مسار مخصص لطلبة حقل اللغات والقانون',
      'تأسيس، أوراق عمل، امتحانات محوسبة، وملخصات فيديو',
    ],
  },
  {
    id: 'accounting',
    title: 'مادة المحاسبة',
    audience: 'طلبة التوجيهي في المدارس والمراكز الثقافية',
    description:
      'تأسيس عملي رصين في القيود المحاسبية، دفتر اليومية، دفتر الأستاذ، وميزان المراجعة بأسلوب احترافي يمنع الأخطاء المتكررة.',
    highlights: [
      'تبسيط تحليل العمليات المالية',
      'إتقان القيد المزدوج والترحيل المحاسبي',
      'متابعة فردية وتدريب على أنماط الوزارة',
    ],
  },
];

export const UNIT1_LESSONS = [
  { key: 'all', num: 'الكل', label: 'جميع الدروس' },
  { key: 'l1', num: '01', label: 'الدورة المحاسبية' },
  { key: 'l2', num: '02', label: 'نظرية القيد المزدوج' },
  { key: 'l3', num: '03', label: 'القيود المحاسبية' },
  { key: 'l4', num: '04', label: 'دفتر اليومية' },
  { key: 'l5', num: '05', label: 'دفتر الأستاذ' },
  { key: 'l6', num: '06', label: 'ميزان المراجعة' },
];

export const WORKSHEETS: WorksheetItem[] = [
  {
    id: 'ws-1',
    code: 'WS-01',
    title: 'ورقة عمل للوحدة الأولى كاملة',
    subtitle: 'تدريبات شاملة ومكثفة تغطي كافة مفاهيم ومسائل الوحدة الأولى في الثقافة المالية',
    lessonTag: 'شامل الوحدة الأولى',
    lessonKeys: ['l1', 'l2', 'l3', 'l4', 'l5'],
    unit: 'الفصل الأول • الوحدة الأولى',
    url: 'https://acrobat.adobe.com/id/urn:aaid:sc:AP:e27fcba2-6442-4d21-8c2e-c823771117a9',
  },
  {
    id: 'ws-2',
    code: 'WS-02',
    title: 'ورقة عمل مراجعة الدرس الثاني والثالث والرابع',
    subtitle: 'مراجعة مركزة تربط نظرية القيد المزدوج بالقيود المحاسبية وتطبيقات دفتر اليومية',
    lessonTag: 'الدروس 2 • 3 • 4',
    lessonKeys: ['l2', 'l3', 'l4'],
    unit: 'الفصل الأول • الوحدة الأولى',
    url: 'https://acrobat.adobe.com/id/urn:aaid:sc:AP:bd130757-a1f1-4957-bd5f-0de2d3180122',
  },
  {
    id: 'ws-3',
    code: 'WS-03',
    title: 'ورقة عمل القيد المزدوج',
    subtitle: 'تمارين تطبيقية لإتقان تحديد الأطراف المدينة والدائنة في المعاملات المالية',
    lessonTag: 'الدرس الثاني',
    lessonKeys: ['l2'],
    unit: 'الفصل الأول • الوحدة الأولى',
    url: 'https://acrobat.adobe.com/id/urn:aaid:sc:AP:0adfb96b-cf35-4697-a588-b5875c808575',
  },
  {
    id: 'ws-4',
    code: 'WS-04',
    title: 'ورقة عمل العمليات المالية',
    subtitle: 'نماذج تحليل العمليات المالية وأثرها المباشر على المعادلة المحاسبية والحسابات',
    lessonTag: 'تطبيقات العمليات المالية',
    lessonKeys: ['l1', 'l2', 'l3'],
    unit: 'الفصل الأول • الوحدة الأولى',
    url: 'https://acrobat.adobe.com/id/urn:aaid:sc:ap:afe5d2d0-5b0d-4f17-960b-a11ff58f9ce0',
  },
];

const exam = (no: number, unit: ExamItem['unit'], lessonKeys: string[], title: string, topic: string, joId: string): ExamItem => ({
  id: `exam-${no}`,
  number: String(no).padStart(2, '0'),
  unit,
  lessonKeys,
  title,
  topic,
  url: `https://www.joacademy.com/ar/online-exams/${joId}`,
});

/** امتحانات الأستاذ على جو أكاديمي، الفصل الأول كاملاً. امتحان الوحدة بلا مفاتيح دروس */
export const ONLINE_EXAMS: ExamItem[] = [
  exam(1, 1, ['l1'], 'امتحان الدرس الأول', 'الدورة المحاسبية', '5564'),
  exam(2, 1, ['l2'], 'امتحان الدرس الثاني', 'نظرية القيد المزدوج', '5606'),
  exam(3, 1, ['l3'], 'امتحان الدرس الثالث', 'القيود المحاسبية', '5669'),
  exam(4, 1, ['l4'], 'امتحان الدرس الرابع', 'دفتر اليومية', '5752'),
  exam(5, 1, ['l5'], 'امتحان الدرس الخامس', 'دفتر الأستاذ', '5836'),
  exam(6, 1, ['l6'], 'امتحان الدرس السادس', 'ميزان المراجعة', '5951'),
  exam(7, 1, [], 'امتحان الوحدة الأولى', 'الوحدة كاملة', '6084'),
  exam(8, 2, ['u2l1'], 'امتحان الدرس الأول', 'القوائم المالية', '6167'),
  exam(9, 2, ['u2l2', 'u2l3'], 'امتحان الدرسين الثاني والثالث', 'إقفال الحسابات والتحليل المالي', '6287'),
  exam(10, 2, [], 'امتحان الوحدة الثانية', 'الوحدة كاملة مع النسب المالية', '7442'),
  exam(11, 3, ['u3l1'], 'امتحان الدرس الأول', 'الأسواق المالية', '8225'),
  exam(12, 3, ['u3l2'], 'امتحان الدرس الثاني', 'الأصول المالية', '8547'),
  exam(13, 3, ['u3l3'], 'امتحان الدرس الثالث', 'البنك المركزي', '8733'),
  exam(14, 3, ['u3l4'], 'امتحان الدرس الرابع', 'الاستقرار المصرفي والمالي', '9075'),
  exam(15, 3, [], 'امتحان الوحدة الثالثة', 'الوحدة كاملة', '10124'),
];

export const EXAM_UNITS = { 1: 'الوحدة الأولى', 2: 'الوحدة الثانية', 3: 'الوحدة الثالثة' } as const;

export const VIDEO_SUMMARIES: VideoSummaryItem[] = [
  {
    id: 'vid-1',
    youtubeId: 'dJTHEDMbpDc',
    title: 'ملخص الدرس الأول: الدورة المحاسبية',
    lessonTag: 'الدرس الأول',
    lessonKeys: ['l1'],
    description: 'خلاصة مرئية سريعة لمراحل الدورة المحاسبية وتثبيت المفاهيم الأساسية.',
    thumbnail: './images/vid-lesson1.webp',
    url: 'https://youtu.be/dJTHEDMbpDc?si=30CFtWU1Uk0fqGq_',
  },
  {
    id: 'vid-2',
    youtubeId: '_l2NF3QAIng',
    title: 'ملخص الدرس الثاني: القيد المزدوج',
    lessonTag: 'الدرس الثاني',
    lessonKeys: ['l2'],
    description: 'شرح مركّز لقاعدة القيد المزدوج وتحديد المدين والدائن دون أي التباس.',
    thumbnail: './images/vid-lesson2.webp',
    url: 'https://youtu.be/_l2NF3QAIng?si=XE7Co61rV2gjmZbh',
  },
  {
    id: 'vid-3',
    youtubeId: 'azh-8838atc',
    title: 'ملخص الدرس الثالث: القيود المحاسبية',
    lessonTag: 'الدرس الثالث',
    lessonKeys: ['l3'],
    description: 'تطبيقات وحلول سريعة على كتابة القيود المحاسبية البسيطة والمركبة.',
    thumbnail: './images/vid-lesson3.webp',
    url: 'https://youtu.be/azh-8838atc?si=s59bjuY_nO7ic2WP',
  },
  {
    id: 'vid-4',
    youtubeId: 'nHw1giicCKw',
    title: 'ملخص شامل: الدرس الثاني والثالث والرابع',
    lessonTag: 'مراجعة شاملة',
    lessonKeys: ['l2', 'l3', 'l4'],
    description: 'حصة مراجعة متكاملة تربط القيد المزدوج والقيود المحاسبية ودفتر اليومية.',
    thumbnail: './images/vid-review-234.webp',
    url: 'https://youtu.be/nHw1giicCKw?si=-fBU3AyqfFSoY948',
  },
  {
    id: 'vid-5',
    youtubeId: '-2jHIQBssGg',
    title: 'ملخص الدرس السادس: ميزان المراجعة',
    lessonTag: 'الدرس السادس',
    lessonKeys: ['l6'],
    description: 'أهم أفكار ميزان المراجعة في أقل من أربع دقائق.',
    thumbnail: './images/vid-lesson6.webp',
    url: 'https://www.youtube.com/watch?v=-2jHIQBssGg',
  },
  {
    id: 'vid-6',
    youtubeId: '9SbtocIfBt0',
    title: 'مراجعة الوحدة الأولى كاملة',
    lessonTag: 'الوحدة الأولى',
    lessonKeys: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'],
    description: 'مراجعة كل دروس الوحدة الأولى في حصة واحدة مدتها 55 دقيقة.',
    thumbnail: './images/vid-unit1-review.webp',
    url: 'https://www.youtube.com/watch?v=9SbtocIfBt0',
  },
];

export const TEXTBOOKS = [
  {
    title: 'كتاب الطالب — الثقافة المالية',
    grade: 'الصف الثاني عشر • الفصل الدراسي الأول',
    publisher: 'المركز الوطني لتطوير المناهج — المملكة الأردنية الهاشمية',
    description: 'ثلاث وحدات: الدورة المحاسبية في المؤسسات الخدمية، والقوائم المالية والتحليل المالي، والقطاع المالي.',
    cover: './images/textbook-cover.webp',
    url: 'https://acrobat.adobe.com/id/urn:aaid:sc:ap:cbf799c5-f2ba-45e6-8f2d-a83ad1b23bdf',
  },
  {
    title: 'كتاب الطالب — الثقافة المالية',
    grade: 'الصف الثاني عشر • الفصل الدراسي الثاني',
    publisher: 'المركز الوطني لتطوير المناهج — المملكة الأردنية الهاشمية',
    description:
      'أربع وحدات: المؤسسات المالية الدولية، والاستدامة المالية، والذكاء الاصطناعي التوليدي، والسياسات الاقتصادية.',
    cover: './images/textbook-cover-2.webp',
    url: OFFICIAL.semester2,
  },
];

const COURSES: Omit<CourseItem, 'url'>[] = [
  {
    id: 'c-foundation-2009',
    title: 'الدورة التأسيسية الثقافة المالية — فصل أول (جيل 2009)',
    category: '2009',
    badge: 'مسجل • مجانية بالكامل',
    duration: '2:53 ساعة',
    price: 'مجانية (0 دينار)',
    isFree: true,
    isFeatured: true,
    cover: './images/course-foundation.webp',
  },
  {
    id: 'c-interactive-1-2009',
    title: 'الثقافة المالية — الصف الثاني عشر — تفاعلي فصل أول (2009)',
    category: '2009',
    badge: 'تفاعلي مباشر (6G)',
    duration: '29:44 ساعة',
    price: '60 دينار',
    cover: './images/course-interactive.webp',
  },
  {
    id: 'c-recorded-1-2009',
    title: 'الثقافة المالية — الصف الثاني عشر — مسجل فصل أول (2009)',
    category: '2009',
    badge: 'مسجل • متاح دائماً',
    duration: '28:56 ساعة',
    price: '50 دينار',
    cover: './images/course-recorded.webp',
  },
  {
    id: 'c-interactive-2-2009',
    title: 'ثقافة مالية — الصف الثاني عشر — تفاعلي فصل ثاني (2009)',
    category: '2009',
    badge: 'تفاعلي مباشر (6G)',
    duration: '4:59+ ساعة',
    price: '60 دينار',
    cover: './images/course-interactive.webp',
  },
  {
    id: 'c-recorded-2-2009',
    title: 'الثقافة المالية — الصف الثاني عشر — مسجل فصل ثاني (2009)',
    category: '2009',
    badge: 'مسجل • متاح دائماً',
    duration: '4:59+ ساعة',
    price: '50 دينار',
    cover: './images/course-recorded.webp',
  },
  {
    id: 'c-schools-2009',
    title: 'الثقافة المالية — الصف الثاني عشر — مدارس فصل أول (2009)',
    category: 'takhassus',
    badge: 'برنامج المدارس',
    duration: '27:58 ساعة',
    price: 'تفعيل البطاقة',
    cover: './images/course-recorded.webp',
  },
  {
    id: 'c-takmeeli-2008-1',
    title: 'الثقافة المالية — تكميلي فصل أول (جيل 2008)',
    category: 'takmeeli',
    badge: 'تكميلي 2008',
    duration: '32:21 ساعة',
    price: '23 دينار',
    cover: './images/course-recorded.webp',
  },
  {
    id: 'c-takmeeli-2008-m',
    title: 'الثقافة المالية — تكميلي مكثف (جيل 2008)',
    category: 'takmeeli',
    badge: 'مكثف 2008',
    duration: '25:38 ساعة',
    price: '23 دينار',
    cover: './images/course-interactive.webp',
  },
];

export const JO_ACADEMY_COURSES: CourseItem[] = COURSES.map((c) => {
  const live = joCourse(c.id);
  return {
    ...c,
    url: live.url,
    duration: `${live.duration}${live.growing ? '+' : ''} ساعة`,
    price: live.price === undefined ? c.price : live.price === 0 ? 'مجانية (0 دينار)' : `${live.price} دينار`,
  };
});

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'whatsapp',
    name: 'مجتمع الواتساب الطلابي',
    handle: 'قروب جيل 2009 الرسمي',
    description: 'أوراق العمل أولاً بأول، تنبيهات البثوث المباشرة، ومتابعة يومية مع الأستاذ.',
    ctaLabel: 'انضم للمجتمع الآن',
    url: 'https://chat.whatsapp.com/EpyLgpXVFUH5RlrYobdRd4',
    brandColor: '#15803D',
    accentBg: 'rgba(21, 128, 61, 0.1)',
  },
  {
    id: 'youtube',
    name: 'قناة اليوتيوب الرسمية',
    handle: '@mukhtaryassen87',
    description: 'ملخصات الدروس، حلول الأسئلة الوزارية، ومراجعات شاملة لوحدات الثقافة المالية.',
    ctaLabel: 'اشترك وشاهد الدروس',
    url: 'https://www.youtube.com/@mukhtaryassen87',
    brandColor: '#DC2626',
    accentBg: 'rgba(220, 38, 38, 0.1)',
  },
  {
    id: 'instagram',
    name: 'حساب الإنستغرام',
    handle: '@mukhtar_yassen',
    description: 'نصائح دراسية مركزة، مقتطفات من الحصص، وأخبار أوائل المملكة.',
    ctaLabel: 'تابع الحساب',
    url: 'https://www.instagram.com/mukhtar_yassen',
    brandColor: '#BE185D',
    accentBg: 'rgba(190, 24, 93, 0.1)',
  },
  {
    id: 'facebook',
    name: 'صفحة الفيسبوك',
    handle: 'الأستاذ مختار ياسين',
    description: 'إعلانات المراكز والدورات، النتائج المميزة، والمنشورات التفاعلية للطلبة والأهالي.',
    ctaLabel: 'زيارة الصفحة',
    url: 'https://www.facebook.com/profile.php?id=100063463481268',
    brandColor: '#1877F2',
    accentBg: 'rgba(24, 119, 242, 0.1)',
  },
  {
    id: 'threads',
    name: 'حساب ثريدز (Threads)',
    handle: '@mukhtar_yassen',
    description: 'ومضات معرفية وأسئلة ذهنية سريعة لطلبة التوجيهي يومياً.',
    ctaLabel: 'متابعة على ثريدز',
    url: 'https://www.threads.com/@mukhtar_yassen',
    brandColor: '#0F172A',
    accentBg: 'rgba(15, 23, 42, 0.08)',
  },
  {
    id: 'joacademy',
    name: 'ملف الأستاذ على جو أكاديمي',
    handle: 'منصة جو أكاديمي التعليمية',
    description: 'التسجيل في الدورات التفاعلية والمسجلة، التأسيس المجاني، والامتحانات المحوسبة.',
    ctaLabel: 'افتح ملف جو أكاديمي',
    url: 'https://www.joacademy.com/teachers/%D9%85%D8%AE%D8%AA%D8%A7%D8%B1-%D9%8A%D8%A7%D8%B3%D9%8A%D9%86',
    brandColor: '#0284C7',
    accentBg: 'rgba(2, 132, 199, 0.1)',
  },
];

export const VERIFIED_FACTS_EEAT: VerifiedFactRow[] = [
  { term: 'الاسم والصفة الرسمية', detail: 'الأستاذ مختار ياسين — أستاذ الثقافة المالية والمحاسبة للتوجيهي (الأردن)' },
  { term: 'التدقيق المنهجي الرسمي', detail: 'مدقق منهاج الثقافة المالية في المركز الوطني لتطوير المناهج' },
  { term: 'المسمى الوظيفي', detail: 'معلم الثقافة المالية والمحاسبة' },
  { term: 'سنوات الخبرة التدريسية', detail: '17 سنة في المراكز الثقافية والمدارس الخاصة ومنصة جو أكاديمي' },
  { term: 'أوائل المملكة', detail: 'أكثر من 100 طالب وطالبة من أوائل الثانوية العامة في المملكة الأردنية' },
  { term: 'العلامات الكاملة', detail: 'أكثر من 2,000 طالب حاصل على العلامة الكاملة في مبحث الثقافة المالية' },
  { term: 'الحقول المشمولة', detail: 'مادة الثقافة المالية لطلبة حقل الأعمال وطلبة حقل اللغات والقانون + مادة المحاسبة' },
  { term: 'المدارس الحالية', detail: 'مدارس سكاي الوطنية • مدارس ألفا الدولية • مدارس الشوف الدولية' },
  { term: 'الحضور على جو أكاديمي', detail: `${JO_FOLLOWERS}+ متابع • ${JO_COURSES_COUNT} دورة متخصصة (تأسيس مجاني، تفاعلي، مسجل، مدارس، تكميلي)` },
  { term: 'التواصل مع الأستاذ', detail: 'عبر واتساب فقط' },
  {
    term: 'مصدر المعلومات',
    detail: `المرجع العلمي هو كتاب الثقافة المالية (الطبعة الثانية 2026) الصادر عن المركز الوطني لتطوير المناهج، والمتابعون والدورات والأسعار من جو أكاديمي (${JO_UPDATED.label})، وسنوات الخبرة ونتائج الطلبة والمدارس والاعتماد المنهجي من السيرة الذاتية للأستاذ`,
  },
];

/** الإجابة كاملة كما تظهر في الصفحة، وبها تُكتب البيانات المنظمة */
export const faqAnswer = (f: FaqItem) => `${f.directAnswer} ${f.supportingFact}`;

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'profile',
    question: 'من هو الأستاذ مختار ياسين وما خبرته في تدريس الثقافة المالية والمحاسبة؟',
    directAnswer:
      'الأستاذ مختار ياسين هو معلم خبير لمادتي الثقافة المالية والمحاسبة لطلبة التوجيهي في الأردن، بخبرة تمتد لـ 17 عاماً عبر المراكز الثقافية والمدارس الخاصة ومنصة جو أكاديمي، وقد خرّج أكثر من 100 طالب من أوائل المملكة وأكثر من 2,000 طالب حاصل على العلامة الكاملة.',
    supportingFact: 'دوراته وعدد متابعيه ظاهرة على ملفه في جو أكاديمي، وأرقام النتائج بحسب سيرته الذاتية.',
    sources: [
      ['ملف الأستاذ على جو أكاديمي', TEACHER_INFO.joAcademyProfile],
      ['مصدر كل معلومة عن الأستاذ', './about/'],
    ],
  },
  {
    id: 'faq-2',
    category: 'profile',
    question: 'كيف أختار أفضل أستاذ ثقافة مالية توجيهي في الأردن؟',
    directAnswer:
      'لا يوجد تصنيف رسمي لمعلمي الثقافة المالية في الأردن، فقارن بينهم في خمسة أمور: حصة مجانية تجربها، وخبرة في المادة نفسها، وتدريب بعد كل درس، وأكثر من طريقة للدراسة، ونتائج الطلبة السابقين. ثم اختر من تفهم شرحه أسرع.',
    supportingFact: `وهذا موقع الأستاذ مختار ياسين، وهذه بياناته لتقارنها بغيره: دورة تأسيسية مجانية على جو أكاديمي، و17 عاماً في تدريس الثقافة المالية والمحاسبة، وأوراق عمل، و${ONLINE_EXAMS.length} امتحاناً إلكترونياً تغطي الفصل الأول كاملاً.`,
    sources: [
      ['الدورة التأسيسية المجانية', courseUrl('c-foundation-2009')],
      ['الامتحانات الإلكترونية', './resources/#exams'],
    ],
  },
  {
    id: 'faq-3',
    category: 'curriculum',
    question: 'لأي حقول وتخصصات تُدرَّس مادة الثقافة المالية مع الأستاذ مختار ياسين؟',
    directAnswer:
      'تُدرَّس مادة الثقافة المالية للصف الثاني عشر لطلبة حقل الأعمال وطلبة حقل اللغات والقانون في التوجيهي الأردني (جيل 2009)، بالإضافة إلى تدريس مادة المحاسبة ودورات التكميلي لجيل 2008 و2007.',
    supportingFact: 'تشمل الوحدة الأولى: الدورة المحاسبية، القيد المزدوج، القيود المحاسبية، دفتر اليومية، دفتر الأستاذ، وميزان المراجعة.',
    sources: [
      ['كتب الصف الثاني عشر، المركز الوطني لتطوير المناهج', OFFICIAL.bookList],
      ['دليل المادة وكل الدروس', './financial-literacy/'],
    ],
  },
  {
    id: 'faq-4',
    category: 'profile',
    question: 'ما هي المدارس التي يدرّس فيها الأستاذ مختار ياسين حالياً؟',
    directAnswer:
      'يدرّس الأستاذ مختار ياسين حالياً في ثلاث مدارس خاصة رائدة في الأردن هي: مدارس سكاي الوطنية، مدارس ألفا الدولية، ومدارس الشوف الدولية، إلى جانب تدريسه الإلكتروني عبر منصة جو أكاديمي والمراكز الثقافية.',
    supportingFact: `كما تتوفر دورة خاصة لطلبة المدارس على منصة جو أكاديمي مدتها ${courseHours('c-schools-2009')} ساعة.`,
    sources: [
      ['دورة المدارس على جو أكاديمي', courseUrl('c-schools-2009')],
      ['مصدر كل معلومة عن الأستاذ', './about/'],
    ],
  },
  {
    id: 'faq-5',
    category: 'bag',
    question: 'ماذا تضم الحقيبة الإلكترونية لمادة الثقافة المالية؟',
    directAnswer:
      `تضم الحقيبة الإلكترونية للأستاذ مختار ياسين ${WORKSHEETS.length} أوراق عمل شاملة بصيغة PDF، و${ONLINE_EXAMS.length} امتحاناً إلكترونياً على جو أكاديمي لدروس الفصل الأول ووحداته، و${VIDEO_SUMMARIES.length} فيديوهات ملخصات ومراجعة على يوتيوب، بالإضافة إلى كتاب الطالب للفصلين الأول والثاني.`,
    supportingFact: 'جميع المصادر منظمة حسب الدرس مع مؤشر تفاعلي لتتبع إنجاز الطالب.',
    sources: [
      ['كل الملفات والامتحانات', './resources/'],
      ['كتاب الفصل الأول، الطبعة الثانية 2026 (PDF)', OFFICIAL.semester1],
    ],
  },
  {
    id: 'faq-6',
    category: 'enrollment',
    question: 'هل توجد دورة تأسيسية مجانية لمادة الثقافة المالية توجيهي 2009؟',
    directAnswer:
      'نعم، يوفر الأستاذ مختار ياسين الدورة التأسيسية المسجلة لمادة الثقافة المالية (الفصل الأول - جيل 2009) مجاناً بالكامل بقيمة 0 دينار عبر منصة جو أكاديمي وبمدة تقارب 3 ساعات تأسيسية.',
    supportingFact: 'يمكن التسجيل والبدء مباشرة من قسم الدورات الرسمية أو ملف الأستاذ على جو أكاديمي.',
    sources: [['صفحة الدورة على جو أكاديمي', courseUrl('c-foundation-2009')]],
  },
  {
    id: 'faq-7',
    category: 'enrollment',
    question: 'كيف أتواصل مع الأستاذ مختار ياسين أو أنضم لقروب الواتساب الرسمي؟',
    directAnswer:
      'يمكن للطلبة مراسلة الأستاذ عبر واتساب، أو الانضمام لقروب الواتساب الرسمي لجيل 2009 ومتابعة حسابات الأستاذ على جو أكاديمي واليوتيوب وإنستغرام وفيسبوك وثريدز.',
    supportingFact: 'المراسلة عبر واتساب مخصصة لاستفسارات الطلبة والتسجيل بالمراكز والدورات الإلكترونية.',
    sources: [['كل طرق التواصل والحسابات الرسمية', './contact/']],
  },
  {
    id: 'faq-8',
    category: 'enrollment',
    question: 'كم سعر دورات مختار ياسين على جو أكاديمي؟',
    directAnswer:
      `لجيل 2009: الدورة التأسيسية مجانية، والدورة المسجلة ${jod(coursePrice('c-recorded-1-2009'))} للفصل، والدورة التفاعلية ${jod(coursePrice('c-interactive-1-2009'))} للفصل. ولجيل 2008 دورات التكميلي ${jod(coursePrice('c-takmeeli-2008-1'))}. قد تتغير الأسعار، والمعتمد هو السعر الظاهر على جو أكاديمي.`,
    supportingFact: 'التسجيل والدفع يتمان على منصة جو أكاديمي مباشرة.',
    sources: [
      ['أسعار كل الدورات والفرق بينها', './courses/#pricing'],
      ['ملف الأستاذ على جو أكاديمي', TEACHER_INFO.joAcademyProfile],
    ],
  },
  {
    id: 'faq-9',
    category: 'curriculum',
    question: 'كم العلامة الكاملة لمادة الثقافة المالية توجيهي 2009 وكيف أحصل عليها؟',
    directAnswer:
      'العلامة الكاملة لمادة الثقافة المالية لطلبة التوجيهي (جيل 2009) هي 175 علامة. وللوصول إليها يبدأ الطالب بفهم الدورة المحاسبية والقيود في الفصل الأول عملياً، ثم يحل أوراق العمل الأربع وبنك الـ 224 سؤالاً والامتحانات الـ 15 المحوسبة.',
    supportingFact: 'خرّج الأستاذ مختار ياسين أكثر من 2,000 طالب حاصل على العلامة الكاملة وفق سيرته الذاتية.',
    sources: [
      ['خريطة المنهاج والأرقام', './financial-literacy/#curriculum-map'],
      ['بنك الأسئلة التجريبي', './questions/'],
    ],
  },
  {
    id: 'faq-10',
    category: 'curriculum',
    question: 'ما الفرق بين الثقافة المالية لحقل الأعمال وحقل اللغات والقانون؟',
    directAnswer:
      'يدرس طلبة حقل الأعمال وطلبة حقل اللغات والقانون كتاب الثقافة المالية نفسه الصادر عن المركز الوطني لتطوير المناهج (7 وحدات و28 درساً للطبعة الثانية 2026)، ويقدّم الأستاذ مختار ياسين شرحاً مبسطاً للأساس المحاسبي يلائم طلبة الحقلين معاً.',
    supportingFact: 'تركّز الوحدة الأولى والثانية على المحاسبة والقوائم المالية، فيما تركز الوحدات الثالثة والرابعة والخامسة والسادسة والسابعة على الأسواق والمؤسسات والاستدامة والذكاء الاصطناعي والسياسات.',
    sources: [
      ['مسارات الحقول في الدليل', './financial-literacy/#curriculum-map'],
      ['كتاب الطالب الرسمي', OFFICIAL.semester1],
    ],
  },
  {
    id: 'faq-11',
    category: 'bag',
    question: 'كيف أستخدم أدوات المحاسبة المجانية على موقع مختار ياسين بدون تسجيل؟',
    directAnswer:
      'تعمل الأدوات الثلاث مباشرة في المتصفح مجاناً وبلا تسجيل: مدرّب القيود المحاسبية لتحديد المدين والدائن مع التصحيح الفوري، وحاسبة القوائم المالية لإعداد ميزان المراجعة وقائمة الدخل والمركز المالي، وحاسبة النسب المالية للسيولة والربحية والمديونية.',
    supportingFact: 'تتضمن صفحات الأدوات أيضاً جداول HTML ثابتة للعمليات الجاهزة والقوانين والأمثلة المحلولة لتعمل حتى دون تفعيل JavaScript.',
    sources: [
      ['مدرّب القيود المحاسبية', './tools/journal-entry/'],
      ['حاسبة القوائم المالية', './tools/financial-statements/'],
      ['حاسبة النسب المالية', './tools/ratios/'],
    ],
  },
  {
    id: 'faq-12',
    category: 'bag',
    question: 'كم سؤالاً في بنك الأسئلة وهل تغطي الدروس الكتاب كاملاً؟',
    directAnswer:
      'يضم بنك الأسئلة على هذا الموقع 224 سؤال اختيار من متعدد مجانية بمعدل 8 أسئلة لكل درس من الدروس الـ 28 مع تفسير الإجابة وامتحان تجريبي، إضافة إلى 15 امتحاناً إلكترونياً على منصة جو أكاديمي تغطي الفصل الأول كاملاً.',
    supportingFact: 'تنبّه المنصة إلى أن أسئلة الموقع تدريبية وضعها الموقع على الكتاب الرسمي وليست أسئلة وزارية رسمية.',
    sources: [
      ['بنك الأسئلة الـ 224', './questions/'],
      ['سؤال اليوم السريع', './daily/'],
    ],
  },
];
