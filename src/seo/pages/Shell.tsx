import type { ReactNode } from 'react';
import { Menu, MessageCircle } from 'lucide-react';
import { TEACHER_INFO } from '../../data/siteData';
import { Ext } from '../kit';
import type { QA } from '../lessons';
import { NAV, TabBar, navHref } from '../siteNav';
import type { Crumb, PageCtx } from './types';

export const GUIDE_CRUMB: Crumb = ['دليل الثقافة المالية', 'financial-literacy/'];

const FOOTER: { title: string; links: Crumb[] }[] = [
  {
    title: 'الفصل الأول',
    links: [
      ['دليل المادة وكل الدروس', 'financial-literacy/'],
      ['ملخص الوحدة الأولى', 'summaries/unit-1/'],
      ['ملخص الوحدة الثانية', 'summaries/unit-2/'],
      ['ملخص الوحدة الثالثة', 'summaries/unit-3/'],
    ],
  },
  {
    title: 'الفصل الثاني',
    links: [
      ['وحدات الفصل الثاني', 'semester-2/'],
      ['ملخص الوحدة الرابعة', 'summaries/unit-4/'],
      ['ملخص الوحدة الخامسة', 'summaries/unit-5/'],
      ['ملخص الوحدة السادسة', 'summaries/unit-6/'],
      ['ملخص الوحدة السابعة', 'summaries/unit-7/'],
    ],
  },
  {
    title: 'تدرّب',
    links: [
      ['بنك الأسئلة والامتحان التجريبي', 'questions/'],
      ['مدرّب القيود المحاسبية', 'tools/journal-entry/'],
      ['حاسبة النسب المالية', 'tools/ratios/'],
      ['حاسبة القوائم المالية', 'tools/financial-statements/'],
      ['قاموس المصطلحات', 'glossary/'],
    ],
  },
  {
    title: 'المادة والأستاذ',
    links: [
      ['الكتاب وأوراق العمل والدوسية', 'worksheets/'],
      ['الفرق بين كتاب 2008 و2009', 'book-2008-vs-2009/'],
      ['دورات جو أكاديمي وأسعارها', 'joacademy/'],
      ['الأستاذ مختار ياسين', ''],
      ['English', 'en/'],
    ],
  },
];

export const asset = (root: string, path: string) => root + path.replace(/^\.\//, '');

export function Faq({ items, title = 'أسئلة شائعة' }: { items: QA[]; title?: string }) {
  return (
    <section>
      <h2>{title}</h2>
      {items.map((f) => (
        <div key={f.q} className="doc-qa">
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
    </section>
  );
}

/** زر المشاركة يحتاج رابطاً منشوراً، فلا يظهر قبل تحديد الدومين */
export function Share({ ctx, text }: { ctx: PageCtx; text: string }) {
  if (!ctx.site) return null;
  const message = encodeURIComponent(`${text}\n${ctx.site}/${ctx.path}`);
  return (
    <Ext href={`https://wa.me/?text=${message}`} className="btn btn-emerald">
      شارك الصفحة على واتساب
    </Ext>
  );
}

export function Shell({
  ctx,
  crumb,
  parents = [],
  h1,
  answer,
  children,
  byline,
  toc = true,
  kicker,
  media,
  extra,
  lesson = false,
}: {
  ctx: PageCtx;
  crumb: string;
  parents?: Crumb[];
  h1: string;
  answer: string;
  children: ReactNode;
  byline?: ReactNode;
  /** فهرس محتويات يُبنى من عناوين h2 */
  toc?: boolean;
  /** سطر صغير فوق العنوان */
  kicker?: ReactNode;
  /** فيديو أو صورة بجانب العنوان */
  media?: ReactNode;
  /** أرقام وأزرار تحت الإجابة */
  extra?: ReactNode;
  /** صفحة درس: عرض كامل مع شريط جانبي */
  lesson?: boolean;
}) {
  const { root } = ctx;
  const links = NAV.map(([name, path]) => (
    <a
      key={path}
      href={navHref(root, path)}
      className="nav-link"
      aria-current={!path.startsWith('#') && ctx.path.startsWith(path) ? 'page' : undefined}
    >
      {name}
    </a>
  ));
  return (
    <>
      <a href="#content" className="skip-link">
        انتقل إلى المحتوى
      </a>
      <header className="navbar">
        <div className="container navbar-inner doc-nav-inner">
          <a href={root} className="brand">
            <span>
              <span className="brand-name">{TEACHER_INFO.name}</span>
              <span className="brand-tag">الثقافة المالية والمحاسبة</span>
            </span>
          </a>
          <nav className="doc-nav doc-nav-wide" aria-label="التنقل الرئيسي">
            {links}
          </nav>
          <Ext href={TEACHER_INFO.whatsappDirect} className="btn btn-gold doc-nav-call">
            <MessageCircle size={16} aria-hidden="true" />
            <span>واتساب</span>
          </Ext>
          <details className="site-menu">
            <summary aria-label="القائمة">
              <Menu size={22} aria-hidden="true" />
            </summary>
            <nav aria-label="القائمة">{links}</nav>
          </details>
        </div>
        <div className="doc-progress" aria-hidden="true" />
      </header>

      <main id="content" className={lesson ? 'doc doc-lesson' : 'doc'}>
        <article>
          <header className="hero-stage doc-hero">
            <div className="hero-architectural-grid" />
            <div className={media ? 'container doc-hero-inner has-media' : 'container doc-hero-inner'}>
              <div>
                <nav className="doc-crumbs" aria-label="مسار الصفحة">
                  <a href={root}>الرئيسية</a>
                  {parents.map(([name, path]) => (
                    <span key={path}>
                      <span aria-hidden="true">‹ </span>
                      <a href={root + path}>{name}</a>
                    </span>
                  ))}
                  <span aria-hidden="true">‹</span>
                  <span aria-current="page">{crumb}</span>
                </nav>
                {kicker && <p className="hero-kicker">{kicker}</p>}
                <h1>{h1}</h1>
                <p className="doc-answer">{answer}</p>
                {extra}
                <p className="doc-byline">
                  {byline} آخر تحديث: <time dateTime={ctx.updated}>{ctx.updatedLabel}</time>
                </p>
              </div>
              {media}
            </div>
          </header>
          <div className="container doc-container">
            {toc && <div data-toc="" />}
            {children}
          </div>
        </article>

        <div className="container doc-container doc-after">
          <aside className="concierge-banner doc-teacher" aria-label="عن الأستاذ">
            <img
              src={asset(root, TEACHER_INFO.portraitJoAcademy)}
              alt={TEACHER_INFO.name}
              width={96}
              height={96}
              loading="lazy"
              className="cv-avatar-img"
            />
            <div>
              <p className="doc-teacher-name">
                <a href={root}>{TEACHER_INFO.name}، أستاذ ثقافة مالية توجيهي</a>
              </p>
              <p>
                يدرّس الثقافة المالية والمحاسبة للتوجيهي منذ {TEACHER_INFO.experienceYears} عاماً، عبر جو
                أكاديمي وفي مدارس سكاي الوطنية وألفا الدولية والشوف الدولية.
              </p>
            </div>
            <div className="doc-actions">
              <Ext href={TEACHER_INFO.whatsappDirect} className="btn btn-gold">
                <MessageCircle size={17} aria-hidden="true" />
                اسأل الأستاذ عبر واتساب
              </Ext>
              <Share ctx={ctx} text={h1} />
            </div>
          </aside>
        </div>
      </main>

      <footer className="footer doc-footer">
        <div className="container">
          <nav className="doc-footer-links" aria-label="روابط الموقع">
            {FOOTER.map((col) => (
              <div key={col.title}>
                <p className="footer-title">{col.title}</p>
                <ul className="footer-links">
                  {col.links.map(([name, path]) => (
                    <li key={path}>
                      <a href={root + path}>{name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="footer-bottom">
            <span>
              © {ctx.updated.slice(0, 4)} {TEACHER_INFO.name}
            </span>
            <Ext href={TEACHER_INFO.whatsappDirect}>راسل الأستاذ عبر واتساب</Ext>
          </div>
        </div>
      </footer>
      <TabBar root={root} path={ctx.path || '404'} />
    </>
  );
}

/** مشغل يوتيوب خفيف: صورة وزر، ولا يُحمّل المشغل إلا عند الضغط */
export function VideoEmbed({ id, title }: { id: string; title: string }) {
  const src = `https://www.youtube.com/embed/${id}`;
  const label = title.replace(/[&<>"]/g, '');
  const srcDoc =
    `<style>*{margin:0}a{display:grid;place-items:center;height:100vh;background:#091122 url(https://i.ytimg.com/vi/${id}/hqdefault.jpg) center/cover}` +
    `b{display:grid;place-items:center;width:68px;height:68px;border-radius:50%;background:#e6c372;color:#050912;font-size:26px}</style>` +
    `<a href="${src}?autoplay=1" aria-label="تشغيل: ${label}"><b>&#9654;</b></a>`;
  return (
    <div className="doc-video">
      <iframe
        src={src}
        srcDoc={srcDoc}
        title={title}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </div>
  );
}
