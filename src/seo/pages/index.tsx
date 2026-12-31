import { StrictMode } from 'react';
import App from '../../App';
import { FAQ_ITEMS, faqAnswer } from '../../data/siteData';
import { videosFor } from '../../data/videos';
import { DAILY } from '../daily';
import { GLOSSARY } from '../glossary';
import { UNITS, lessonsOf, unitOf } from '../lessonIndex';
import { LESSON_PAGES, type QA } from '../lessons';
import { SUMMARY_META } from '../summaries';
import { BOOK1, BOOK2, BookAnswers2View, BookAnswersView } from './BookAnswersView';
import { BOOK3, BookAnswers3View } from './BookAnswersUnit3View';
import { BOOK4, BookAnswers4View } from './BookAnswersUnit4View';
import { BOOKS, BookChangesView } from './BookChangesView';
import { DAY, DailyView } from './DailyView';
import { EN, EnglishView } from './EnglishView';
import { GLOSSARY_META, GlossaryView } from './GlossaryView';
import { GUIDE, GuideView } from './GuideView';
import { JO, JoAcademyView } from './JoAcademyView';
import { LessonView } from './LessonView';
import { NotFoundView } from './NotFoundView';
import { HUB, QUESTIONS_CRUMB, QuestionsHubView, UNIT_QUESTIONS, UnitQuestionsView } from './QuestionsViews';
import { S2, Semester2View } from './Semester2View';
import { GUIDE_CRUMB } from './Shell';
import { SummaryView } from './SummaryView';
import { ABOUT, AboutView, CONTACT, ContactView } from './TeacherViews';
import {
  JOURNAL_TOOL,
  JournalToolView,
  RATIO_TOOL,
  RatioToolView,
  STATEMENT_TOOL,
  StatementToolView,
} from './ToolViews';
import type { PageDef } from './types';
import { VIDEOS_META, VideosView } from './VideosView';
import { WORK, WorksheetsView } from './WorksheetsView';

/** صورة المشاركة لكل صفحة، ويرسمها scripts/make-images.mjs */
export const shareImage = (path: string) =>
  path ? `images/share/${path.replace(/\/$/, '').replace(/\//g, '-')}.jpg` : 'images/og-mukhtar-yassin.jpg';
export const lessonImage = (slug: string) => `images/lessons/${slug}.webp`;

interface ToolText {
  title: string;
  description: string;
  faq: QA[];
}

const home: PageDef = {
  path: '',
  label: 'الأستاذ مختار ياسين',
  title: 'الأستاذ مختار ياسين | ثقافة مالية ومحاسبة توجيهي الأردن',
  description:
    'الأستاذ مختار ياسين، معلم الثقافة المالية والمحاسبة للتوجيهي في الأردن بخبرة 17 عاماً: دورات جو أكاديمي، شرح 28 درساً، بنك أسئلة ودوسية مجانية.',
  type: 'profile',
  schemaType: 'ProfilePage',
  share: 'الأستاذ مختار ياسين',
  faq: FAQ_ITEMS.map((f) => ({ q: f.question, a: faqAnswer(f) })),
  hydrate: true,
  view: () => (
    <StrictMode>
      <App />
    </StrictMode>
  ),
  nodes: (s) => [s.org, s.service, s.joAcademy],
};

const lessons: PageDef[] = LESSON_PAGES.map((lesson) => ({
  path: `lessons/${lesson.slug}/`,
  label: lesson.name,
  title: lesson.title,
  description: lesson.description,
  type: 'article',
  share: `شرح ${lesson.name}`,
  parents: [GUIDE_CRUMB],
  script: 'lesson',
  faq: lesson.faq,
  topics: [lesson.name],
  view: (ctx) => <LessonView ctx={ctx} lesson={lesson} />,
  nodes(s, meta) {
    const [main] = videosFor(lesson.key);
    return [
      s.learning(this, meta, { type: 'شرح درس', teaches: [lesson.name], image: lessonImage(lesson.slug), article: true, book: unitOf(lesson.unit).semester, video: main, terms: GLOSSARY.filter((g) => g.lesson === lesson.key) }),
      ...(main ? [s.video(main)] : []),
    ];
  },
}));

const summaries: PageDef[] = UNITS.map((u) => ({
  path: `summaries/unit-${u.no}/`,
  label: `ملخص ${u.ordinal}`,
  title: SUMMARY_META[u.no].title,
  description: SUMMARY_META[u.no].description,
  type: 'article',
  share: `ملخص ${u.ordinal}`,
  parents: [GUIDE_CRUMB],
  topics: lessonsOf(u.no).map((l) => l.name),
  view: (ctx) => <SummaryView ctx={ctx} unit={u.no} />,
  nodes(s, meta) {
    return [
      s.learning(this, meta, {
        type: 'ملخص',
        teaches: lessonsOf(u.no).map((l) => l.name),
        image: shareImage(this.path),
        article: true,
        book: u.semester,
      }),
    ];
  },
}));

const questions: PageDef[] = [
  {
    path: 'questions/',
    label: 'بنك الأسئلة',
    title: HUB.title,
    description: HUB.description,
    type: 'website',
    schemaType: 'CollectionPage',
    share: 'بنك الأسئلة والامتحان التجريبي',
    parents: [GUIDE_CRUMB],
    script: 'exam',
    faq: HUB.faq,
    view: (ctx) => <QuestionsHubView ctx={ctx} />,
  },
  ...UNITS.map(
    (u): PageDef => ({
      path: `questions/unit-${u.no}/`,
      label: `أسئلة ${u.ordinal}`,
      title: UNIT_QUESTIONS[u.no].title,
      description: UNIT_QUESTIONS[u.no].description,
      type: 'article',
      share: `أسئلة ${u.ordinal} مع الإجابات`,
      parents: [GUIDE_CRUMB, QUESTIONS_CRUMB],
      script: 'mcq',
      topics: lessonsOf(u.no).map((l) => l.name),
      view: (ctx) => <UnitQuestionsView ctx={ctx} unit={u.no} />,
      nodes(s, meta) {
        return [
          s.learning(this, meta, {
            type: 'أسئلة اختيار من متعدد',
            teaches: lessonsOf(u.no).map((l) => l.name),
            image: shareImage(this.path),
          }),
        ];
      },
    })
  ),
];

const daily: PageDef = {
  path: 'daily/',
  label: 'سؤال اليوم',
  title: DAY.title,
  description: DAY.description,
  type: 'article',
  share: 'سؤال اليوم في الثقافة المالية',
  parents: [GUIDE_CRUMB, QUESTIONS_CRUMB],
  script: 'mcq',
  faq: DAY.faq,
  view: (ctx) => <DailyView ctx={ctx} />,
  nodes(s, meta) {
    return [
      s.learning(this, meta, {
        type: 'سؤال اختيار من متعدد',
        teaches: [...new Set(DAILY.map((d) => d.lesson.name))],
        image: shareImage(this.path),
      }),
    ];
  },
};

const tool = (path: string, script: string, label: string, meta: ToolText, view: PageDef['view']): PageDef => ({
  path,
  label,
  title: meta.title,
  description: meta.description,
  type: 'website',
  share: label,
  parents: [GUIDE_CRUMB],
  script,
  faq: meta.faq,
  view,
  nodes(s) {
    return [s.app(this)];
  },
});

const tools: PageDef[] = [
  tool('tools/journal-entry/', 'journal', 'مدرّب القيود المحاسبية', JOURNAL_TOOL, (ctx) => <JournalToolView ctx={ctx} />),
  tool('tools/financial-statements/', 'statements', 'حاسبة القوائم المالية', STATEMENT_TOOL, (ctx) => (
    <StatementToolView ctx={ctx} />
  )),
  tool('tools/ratios/', 'ratios', 'حاسبة النسب المالية', RATIO_TOOL, (ctx) => <RatioToolView ctx={ctx} />),
];

/** كل صفحات الموقع القابلة للفهرسة، ومنها تُبنى خريطة الموقع و llms.txt */
export const PAGES: PageDef[] = [
  home,
  {
    path: 'financial-literacy/',
    label: 'دليل الثقافة المالية',
    title: GUIDE.title,
    description: GUIDE.description,
    type: 'article',
    share: 'دليل الثقافة المالية للتوجيهي',
    faq: GUIDE.faq,
    view: (ctx) => <GuideView ctx={ctx} />,
    nodes: (s) => [s.service],
  },
  {
    path: 'courses/',
    label: 'دورات جو أكاديمي',
    title: JO.title,
    description: JO.description,
    type: 'website',
    schemaType: 'CollectionPage',
    share: 'دورات مختار ياسين على جو أكاديمي',
    faq: JO.faq,
    view: (ctx) => <JoAcademyView ctx={ctx} />,
    nodes: (s) => [s.org, s.service, s.joAcademy, ...s.courses()],
  },
  {
    path: 'resources/',
    label: 'الكتاب وأوراق العمل والدوسية',
    title: WORK.title,
    description: WORK.description,
    type: 'website',
    schemaType: 'CollectionPage',
    share: 'كتاب الثقافة المالية وأوراق العمل',
    parents: [GUIDE_CRUMB],
    faq: WORK.faq,
    view: (ctx) => <WorksheetsView ctx={ctx} />,
  },
  ...lessons,
  ...summaries,
  ...questions,
  ...[
    { unit: 1 as const, meta: BOOK1, label: 'حل أسئلة الكتاب: الوحدة الأولى', view: (ctx: PageDef['view'] extends (a: infer A) => unknown ? A : never) => <BookAnswersView ctx={ctx} /> },
    { unit: 2 as const, meta: BOOK2, label: 'حل أسئلة الكتاب: الوحدة الثانية', view: (ctx: PageDef['view'] extends (a: infer A) => unknown ? A : never) => <BookAnswers2View ctx={ctx} /> },
    { unit: 3 as const, meta: BOOK3, label: 'حل أسئلة الكتاب: الوحدة الثالثة', view: (ctx: PageDef['view'] extends (a: infer A) => unknown ? A : never) => <BookAnswers3View ctx={ctx} /> },
    { unit: 4 as const, meta: BOOK4, label: 'حل أسئلة الكتاب: الوحدة الرابعة', view: (ctx: PageDef['view'] extends (a: infer A) => unknown ? A : never) => <BookAnswers4View ctx={ctx} /> },
  ].map(
    (b): PageDef => ({
      path: `book-answers/unit-${b.unit}/`,
      label: b.label,
      title: b.meta.title,
      description: b.meta.description,
      type: 'article',
      share: b.label,
      parents: [GUIDE_CRUMB],
      faq: b.meta.faq,
      topics: lessonsOf(b.unit).map((l) => l.name),
      view: b.view,
      nodes(s, meta) {
        return [
          s.learning(this, meta, {
            type: 'حل أسئلة الكتاب',
            teaches: lessonsOf(b.unit).map((l) => l.name),
            image: shareImage(this.path),
            article: true,
            book: b.unit >= 4 ? 2 : 1,
          }),
        ];
      },
    })
  ),
  daily,
  ...tools,
  {
    path: 'glossary/',
    label: 'قاموس المصطلحات',
    title: GLOSSARY_META.title,
    description: GLOSSARY_META.description,
    type: 'article',
    share: 'قاموس المصطلحات المالية',
    parents: [GUIDE_CRUMB],
    view: (ctx) => <GlossaryView ctx={ctx} />,
    nodes(s) {
      return [s.terms(this, GLOSSARY)];
    },
  },
  {
    path: 'videos/',
    label: 'فيديوهات الدروس',
    title: VIDEOS_META.title,
    description: VIDEOS_META.description,
    type: 'website',
    schemaType: 'CollectionPage',
    share: 'فيديوهات شرح الثقافة المالية',
    parents: [GUIDE_CRUMB],
    view: (ctx) => <VideosView ctx={ctx} />,
  },
  {
    path: 'semester-2/',
    label: 'الفصل الثاني',
    title: S2.title,
    description: S2.description,
    type: 'article',
    share: 'الثقافة المالية: الفصل الثاني',
    parents: [GUIDE_CRUMB],
    faq: S2.faq,
    view: (ctx) => <Semester2View ctx={ctx} />,
  },
  {
    path: 'book-2008-vs-2009/',
    label: 'كتاب 2008 وكتاب 2009',
    title: BOOKS.title,
    description: BOOKS.description,
    type: 'article',
    share: 'كتاب 2008 وكتاب 2009: ماذا تغيّر؟',
    parents: [GUIDE_CRUMB],
    faq: BOOKS.faq,
    view: (ctx) => <BookChangesView ctx={ctx} />,
  },
  {
    path: 'about/',
    label: 'عن الأستاذ',
    title: ABOUT.title,
    description: ABOUT.description,
    type: 'profile',
    schemaType: 'AboutPage',
    share: 'من هو الأستاذ مختار ياسين؟',
    faq: ABOUT.faq,
    view: (ctx) => <AboutView ctx={ctx} />,
    nodes: (s) => [s.org, s.joAcademy],
  },
  {
    path: 'contact/',
    label: 'التواصل مع الأستاذ',
    title: CONTACT.title,
    description: CONTACT.description,
    type: 'website',
    schemaType: 'ContactPage',
    share: 'تواصل مع الأستاذ مختار ياسين',
    faq: CONTACT.faq,
    view: (ctx) => <ContactView ctx={ctx} />,
    nodes: (s) => [s.org, s.service],
  },
  {
    path: 'en/',
    label: 'Mukhtar Yassin (English)',
    title: EN.title,
    description: EN.description,
    type: 'profile',
    schemaType: 'ProfilePage',
    share: 'Mukhtar Yassin',
    lang: 'en',
    faq: EN.faq,
    view: (ctx) => <EnglishView ctx={ctx} />,
    nodes: (s) => [s.org, s.service, s.joAcademy],
  },
];

export const NOT_FOUND: PageDef = {
  path: '404.html',
  label: 'صفحة غير موجودة',
  title: 'الصفحة غير موجودة | مختار ياسين',
  description: 'الصفحة المطلوبة غير موجودة.',
  type: 'website',
  share: '',
  view: (ctx) => <NotFoundView ctx={ctx} />,
};
