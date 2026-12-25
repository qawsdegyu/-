export interface ToolMeta {
  path: string;
  name: string;
  teaser: string;
  /** مفاتيح الدروس التي تفيدها الأداة */
  lessons: string[];
}

export const TOOLS: ToolMeta[] = [
  {
    path: 'tools/journal-entry/',
    name: 'مدرّب القيود المحاسبية',
    teaser: 'عملية مالية جديدة كل مرة: اختر المدين والدائن واعرف خطأك فوراً.',
    lessons: ['l2', 'l3', 'l4'],
  },
  {
    path: 'tools/financial-statements/',
    name: 'حاسبة القوائم المالية',
    teaser: 'اكتب أرصدة الحسابات تحصل على ميزان المراجعة والقوائم الثلاث.',
    lessons: ['l5', 'l6', 'u2l1', 'u2l2'],
  },
  {
    path: 'tools/ratios/',
    name: 'حاسبة النسب المالية',
    teaser: 'تحسب النسب الست وتشرح معنى كل نتيجة.',
    lessons: ['u2l3', 'u2l4'],
  },
];

export const toolsFor = (lessonKey: string) => TOOLS.filter((t) => t.lessons.includes(lessonKey));
