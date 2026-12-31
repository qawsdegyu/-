import { JO_ACADEMY_COURSES, SCHOOLS, TEACHER_INFO, coursePrice } from '../data/siteData';
import type { Video } from '../data/videos';
import { OFFICIAL } from '../data/official';
import { termId, type Term } from './glossary';
import { SEMESTER_NAME, type Semester } from './lessonIndex';
import type { QA } from './lessons';
import type { PageDef, PageMeta } from './pages/types';

export type Node = Record<string, unknown>;

/** المنصة نفسها: المعرّف والشعار وسنة التأسيس كما تنشرها جو أكاديمي في موقعها، والحسابات من تذييل صفحتها الرئيسية */
const JO: Node = {
  '@type': 'Organization',
  '@id': 'https://www.joacademy.com/#organization',
  name: 'جو أكاديمي',
  alternateName: 'Jo Academy',
  url: 'https://www.joacademy.com',
};
const JO_FULL: Node = {
  ...JO,
  description: 'منصة تعليم إلكتروني أردنية يقدّم عليها الأستاذ مختار ياسين دوراته في الثقافة المالية.',
  logo: 'https://www.joacademy.com/android-chrome-512x512.png',
  foundingDate: '2014',
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: 'https://www.joacademy.com/help', availableLanguage: 'ar' },
  sameAs: [
    'https://www.linkedin.com/company/jo-academy/',
    'https://www.facebook.com/JoAcademy',
    'https://www.youtube.com/@JoAcademy',
    'https://www.instagram.com/joacademyjo',
  ],
};
const SUBJECT: Node = { '@type': 'Thing', name: 'الثقافة المالية' };
const isProfile = (page: PageDef) => !!page.schemaType && page.schemaType !== 'CollectionPage';
const LEVEL = 'الصف الثاني عشر (التوجيهي الأردني)';

/** 28:56 ← PT28H56M */
const workload = (duration: string) => {
  const [h, m] = duration.match(/\d+/g) ?? [];
  return `PT${Number(h)}H${Number(m)}M`;
};

/** جوجل يرفض التاريخ بلا وقت ومنطقة زمنية في ProfilePage، فيُكتب بداية اليوم بتوقيت عمّان */
const stamp = (day: string) => `${day}T00:00:00+03:00`;

export function createSchema(site: string) {
  const abs = (path: string) => `${site}/${path.replace(/^\.?\//, '')}`;
  const personId = abs('#person');
  const orgId = abs('#organization');
  const siteId = abs('#website');
  const serviceId = abs('#service');
  const termUrl = (t: Term) => `${abs('glossary/')}#${termId(t)}`;
  const pageId = (path: string) => `${abs(path)}#webpage`;
  /** بعض الأدوات تقرأ كل وسم وحده، فنكتب الاسم مع المعرّف */
  const byPerson = { '@type': 'Person', '@id': personId, name: TEACHER_INFO.shortName, url: abs('') };
  const byOrg = { '@type': ['EducationalOrganization', 'LocalBusiness'], '@id': orgId, name: `${TEACHER_INFO.name} — الثقافة المالية والمحاسبة`, url: abs('') };
  const personSameAs = [
    TEACHER_INFO.joAcademyProfile,
    'https://www.youtube.com/@mukhtaryassen87',
    'https://www.instagram.com/mukhtar_yassen',
    'https://www.threads.com/@mukhtar_yassen',
    'https://www.facebook.com/profile.php?id=100063463481268',
    'https://linktr.ee/mokhtaryaseen',
    abs('about/'),
  ];

  const nccdOrg: Node = {
    '@type': 'GovernmentOrganization',
    name: 'المركز الوطني لتطوير المناهج',
    alternateName: 'National Center for Curriculum Development (NCCD)',
    url: 'https://www.nccd.gov.jo',
  };

  const person: Node = {
    '@type': 'Person',
    '@id': personId,
    name: TEACHER_INFO.shortName,
    honorificPrefix: 'الأستاذ',
    alternateName: ['الأستاذ مختار ياسين', 'أ. مختار ياسين', 'Mukhtar Yassin', 'Mukhtar Yassen', 'Mukhtar Yaseen'],
    jobTitle: `معلم الثقافة المالية والمحاسبة للتوجيهي — ${TEACHER_INFO.nccdRole}`,
    description: `${TEACHER_INFO.nccdRole}، وأستاذ الثقافة المالية والمحاسبة لطلبة التوجيهي في الأردن بخبرة ${TEACHER_INFO.experienceYears} عاماً، عبر منصة جو أكاديمي والمدارس الخاصة.`,
    url: abs(''),
    mainEntityOfPage: { '@id': pageId('') },
    image: abs('images/teacher-portrait.jpg'),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'أسئلة الطلبة والتسجيل',
      telephone: '+962-7-9616-9709',
      url: abs('contact/'),
      availableLanguage: ['ar', 'en'],
    },
    knowsLanguage: ['ar', 'en'],
    knowsAbout: ['الثقافة المالية', 'المحاسبة', 'الدورة المحاسبية', 'القيد المزدوج', 'القوائم المالية', 'النسب المالية', 'التوجيهي الأردني'],
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'اعتماد تدقيق مناهج وطنية',
      name: TEACHER_INFO.nccdRole,
      recognizedBy: nccdOrg,
    },
    worksFor: [
      JO,
      byOrg,
      ...SCHOOLS.map((s) => ({ '@type': 'School', name: s.name, address: { '@type': 'PostalAddress', addressLocality: 'Amman', addressCountry: 'JO' } })),
    ],
    sameAs: personSameAs,
  };

  const org: Node = {
    '@type': ['EducationalOrganization', 'LocalBusiness'],
    '@id': orgId,
    name: `${TEACHER_INFO.name} — الثقافة المالية والمحاسبة`,
    alternateName: ['أكاديمية مختار ياسين', 'Mukhtar Yassin Academy'],
    description:
      'منصة تعليمية متخصصة بمادتي الثقافة المالية والمحاسبة لطلبة التوجيهي في الأردن (عمّان والمحافظات): شرح مجاني لـ 28 درساً، بنك 224 سؤالاً، أدوات محاسبية تفاعلية، ودورات جو أكاديمي.',
    url: abs(''),
    logo: abs('icon-192.png'),
    image: abs('images/og-mukhtar-yassin.jpg'),
    founder: byPerson,
    telephone: '+962-7-9616-9709',
    priceRange: '0 - 60 JOD',
    currenciesAccepted: 'JOD',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Amman',
      addressRegion: 'Amman',
      addressCountry: 'JO',
    },
    areaServed: { '@type': 'Country', name: 'Jordan' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'استفسارات الطلبة والتسجيل في المراكز والدورات',
      telephone: '+962-7-9616-9709',
      url: abs('contact/'),
      availableLanguage: ['ar', 'en'],
    },
    sameAs: personSameAs,
  };

  const service: Node = {
    '@type': 'Service',
    '@id': serviceId,
    name: 'تدريس الثقافة المالية والمحاسبة للتوجيهي الأردني (أونلاين ووجاهي)',
    serviceType: 'خدمات تعليمية وتدريب لطلبة التوجيهي (حقل الأعمال وحقل اللغات والقانون)',
    description:
      'شرح مجاني لجميع دروس الثقافة المالية الـ 28 وبنك أسئلة و3 أدوات محاسبية تفاعلية، إضافة إلى دورات تأسيسية مجانية ومسجلة وتفاعلية عبر جو أكاديمي والتدريس في عمّان والأردن.',
    url: abs('courses/'),
    provider: byOrg,
    areaServed: { '@type': 'Country', name: 'Jordan' },
    availableChannel: [
      { '@type': 'ServiceChannel', serviceUrl: abs('financial-literacy/'), name: 'الشرح والأدوات المجانية عبر الموقع' },
      { '@type': 'ServiceChannel', serviceUrl: TEACHER_INFO.joAcademyProfile, name: 'الدورات المحوسبة عبر جو أكاديمي' },
      { '@type': 'ServiceChannel', serviceUrl: abs('contact/'), name: 'التواصل والاستفسار عبر واتساب والمراكز' },
    ],
    offers: [
      {
        '@type': 'Offer',
        name: 'الشرح والأدوات وبنك الأسئلة والدورة التأسيسية',
        price: 0,
        priceCurrency: 'JOD',
        url: abs('financial-literacy/'),
      },
      {
        '@type': 'Offer',
        name: 'دورات الثقافة المالية التفاعلية والمسجلة والتكميلي على جو أكاديمي',
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: 0,
          maxPrice: 60,
          priceCurrency: 'JOD',
        },
        url: abs('courses/'),
      },
    ],
  };

  const website: Node = {
    '@type': 'WebSite',
    '@id': siteId,
    url: abs(''),
    name: TEACHER_INFO.name,
    alternateName: ['مختار ياسين', 'Mukhtar Yassin', ...(site ? [new URL(site).hostname.replace(/^www\./, '')] : [])],
    inLanguage: ['ar-JO', 'en'],
    publisher: byOrg,
    creator: byPerson,
  };

  const faq = (items: QA[], path: string, lang: string): Node => ({
    '@type': 'FAQPage',
    '@id': `${abs(path)}#faq`,
    inLanguage: lang,
    isPartOf: { '@id': pageId(path) },
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  });

  const crumbs = (page: PageDef): Node => ({
    '@type': 'BreadcrumbList',
    '@id': `${abs(page.path)}#breadcrumb`,
    itemListElement: [[page.lang === 'en' ? 'Home' : 'الرئيسية', ''], ...(page.parents ?? []), [page.label, page.path]].map(
      ([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })
    ),
  });

  const webPage = (page: PageDef, meta: PageMeta, image: string, main?: string): Node => ({
    '@type': page.schemaType ?? 'WebPage',
    '@id': pageId(page.path),
    url: abs(page.path),
    name: page.title,
    description: page.description,
    inLanguage: page.lang ?? 'ar-JO',
    isPartOf: { '@id': siteId },
    publisher: byPerson,
    primaryImageOfPage: { '@type': 'ImageObject', url: abs(image) },
    datePublished: stamp(meta.published),
    dateModified: stamp(meta.modified),
    ...(page.path ? { breadcrumb: { '@id': `${abs(page.path)}#breadcrumb` } } : {}),
    // صفحات التعريف عن الأستاذ، وصفحات الشرح عن موضوعها. وmainEntity يربط الصفحة بمادتها الموصوفة في وسم آخر
    ...(isProfile(page)
      ? { about: byPerson, mainEntity: person }
      : { about: page.topics?.length ? page.topics.map((name) => ({ '@type': 'Thing', name })) : SUBJECT }),
    ...(!isProfile(page) && main ? { mainEntity: { '@id': main } } : {}),
    // لا يُنسب للأستاذ إلا بعد أن يراجع الدروس فعلاً ويُكتب التاريخ في site.config.json
    ...(meta.reviewedOn && page.path.startsWith('lessons/') ? { reviewedBy: byPerson, lastReviewed: meta.reviewedOn } : {}),
  });

  /** الصفحة نفسها، بالمعرّف نفسه، بنوعها العام: كثير من القارئات لا تعرف أن ProfilePage أو CollectionPage صفحة WebPage */
  const plainPage = (page: PageDef, meta: PageMeta): Node => ({
    '@type': 'WebPage',
    '@id': pageId(page.path),
    url: abs(page.path),
    name: page.title,
    datePublished: stamp(meta.published),
    dateModified: stamp(meta.modified),
  });

  const videoId = (v: Video) => `https://www.youtube.com/watch?v=${v.id}`;
  const video = (v: Video): Node => ({
    '@type': 'VideoObject',
    '@id': videoId(v),
    name: `${v.title} مع الأستاذ مختار ياسين`,
    description: v.description,
    thumbnailUrl: [`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`, `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`],
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    uploadDate: v.published,
    duration: v.duration,
    inLanguage: 'ar',
    creator: byPerson,
  });

  /** شرح أو ملخص أو أسئلة: مادة تعليمية مجانية */
  const learning = (
    page: PageDef,
    meta: PageMeta,
    o: { type: string; teaches: string[]; image: string; article?: boolean; book?: Semester; video?: Video; terms?: Term[] }
  ): Node => ({
    '@type': o.article ? ['Article', 'LearningResource'] : 'LearningResource',
    '@id': `${abs(page.path)}#content`,
    ...(o.article ? { headline: page.title } : {}),
    name: page.title,
    description: page.description,
    inLanguage: 'ar-JO',
    educationalLevel: LEVEL,
    learningResourceType: o.type,
    teaches: o.teaches,
    isPartOf: { '@id': siteId },
    ...(o.video ? { video: { '@id': videoId(o.video) } } : {}),
    // مصطلحات الدرس كما هي معرّفة في صفحة القاموس
    ...(o.terms?.length ? { mentions: o.terms.map((t) => ({ '@type': 'DefinedTerm', '@id': termUrl(t), name: t.ar })) } : {}),
    isAccessibleForFree: true,
    // الكتاب الذي بُني عليه الشرح، كما هو مذكور في مراجع الدرس
    ...(o.book
      ? {
          isBasedOn: {
            '@type': 'Book',
            name: `الثقافة المالية، الصف الثاني عشر، ${SEMESTER_NAME[o.book]}`,
            bookEdition: 'الطبعة الثانية 2026',
            url: o.book === 1 ? OFFICIAL.semester1 : OFFICIAL.semester2,
            publisher: { '@type': 'Organization', name: 'المركز الوطني لتطوير المناهج', url: 'https://www.nccd.gov.jo' },
          },
        }
      : {}),
    image: abs(o.image),
    mainEntityOfPage: { '@id': pageId(page.path) },
    publisher: byPerson,
    datePublished: stamp(meta.published),
    dateModified: stamp(meta.modified),
  });

  const app = (page: PageDef): Node => ({
    '@type': 'WebApplication',
    '@id': `${abs(page.path)}#app`,
    name: page.label,
    description: page.description,
    url: abs(page.path),
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'ar-JO',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'JOD' },
    publisher: byPerson,
  });

  const terms = (page: PageDef, list: Term[]): Node => ({
    '@type': 'DefinedTermSet',
    '@id': `${abs(page.path)}#terms`,
    name: page.label,
    inLanguage: ['ar', 'en'],
    hasDefinedTerm: list.map((t) => ({ '@type': 'DefinedTerm', '@id': termUrl(t), url: termUrl(t), name: t.ar, alternateName: t.en, description: t.def })),
  });

  const courses = (): Node[] =>
    JO_ACADEMY_COURSES.map((c) => {
      // دورة المدارس بلا سعر معلن: تُفتح ببطاقة
      const price = c.id === 'c-schools-2009' ? undefined : coursePrice(c.id);
      return {
        '@type': 'Course',
        name: c.title,
        description: `${c.title} مع الأستاذ مختار ياسين على منصة جو أكاديمي.`,
        url: c.url,
        inLanguage: 'ar',
        provider: JO,
        ...(price !== undefined && {
          isAccessibleForFree: price === 0,
          offers: { '@type': 'Offer', category: price === 0 ? 'Free' : 'Paid', price, priceCurrency: 'JOD', url: c.url },
        }),
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'Online',
          courseWorkload: workload(c.duration),
          instructor: byPerson,
        },
      };
    });

  return { abs, person, org, service, website, joAcademy: JO_FULL, faq, crumbs, webPage, plainPage, video, learning, app, terms, courses };
}

export type Schema = ReturnType<typeof createSchema>;
