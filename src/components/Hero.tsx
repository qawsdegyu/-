import { BookOpen, ClipboardCheck, FileText, GraduationCap, MessageCircle, Play } from 'lucide-react';
import { TEACHER_INFO } from '../data/siteData';
import { LESSON_INDEX } from '../seo/lessonIndex';

const GOALS = [
  { href: '#lessons', icon: BookOpen, name: 'أفهم درساً', text: `${LESSON_INDEX.length} درساً مشروحاً بالترتيب` },
  { href: './questions/', icon: ClipboardCheck, name: 'أحل أسئلة', text: 'تصحيح فوري وامتحان تجريبي' },
  { href: './videos/', icon: Play, name: 'أحضر فيديو', text: 'مرتبة بحسب الدرس' },
  { href: './resources/', icon: FileText, name: 'الكتاب والدوسية وأوراق العمل', text: 'ملفات جاهزة للفتح والطباعة' },
];

export function Hero() {
  return (
    <>
      <section id="top" className="hero-stage home-hero">
        <div className="hero-architectural-grid" aria-hidden="true" />
        <div className="container hero-inner">
          <div>
            <div className="hero-kicker">{TEACHER_INFO.badge}</div>
            <h1 className="hero-title">
              {TEACHER_INFO.name}
              <span className="sr-only">، </span>
              <span className="hero-role gold-gradient-text">أستاذ الثقافة المالية والمحاسبة لتوجيهي الأردن</span>
            </h1>
            <p className="home-lead">
              {TEACHER_INFO.name} معلم أردني يدرّس الثقافة المالية والمحاسبة لطلبة التوجيهي منذ {TEACHER_INFO.experienceYears} عاماً، على منصة جو أكاديمي وفي ثلاث مدارس خاصة. هنا تجد دروس كتاب الثقافة المالية للفصلين، وعددها {LESSON_INDEX.length} درساً، مشروحة بالترتيب، ومع كل درس ملخص وأسئلة مع الحل. الشرح مجاني وبدون تسجيل، ويناسب طلبة حقل الأعمال وحقل اللغات والقانون.
            </p>

            <div className="hero-ctas">
              <a href="#lessons" className="btn btn-gold">
                <BookOpen size={18} aria-hidden="true" />
                <span>اختر درسك وابدأ</span>
              </a>
              <a href="#courses" className="btn btn-glass-dark">
                <GraduationCap size={18} aria-hidden="true" />
                <span>دورات الأستاذ</span>
              </a>
              <a
                href={TEACHER_INFO.whatsappCommunity}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-glass-dark"
              >
                <MessageCircle size={18} aria-hidden="true" />
                <span>قروب الواتساب</span>
              </a>
            </div>

            <dl className="hero-metrics-inline home-metrics">
              <div className="hero-metric-item">
                <dt className="hero-metric-lbl">سنة خبرة</dt>{' '}
                <dd className="hero-metric-num">{TEACHER_INFO.experienceYears}</dd>
              </div>
              <div className="hero-metric-item">
                <dt className="hero-metric-lbl">من أوائل المملكة</dt>{' '}
                <dd className="hero-metric-num">{TEACHER_INFO.topRankStudents}</dd>
              </div>
              <div className="hero-metric-item">
                <dt className="hero-metric-lbl">علامة كاملة</dt>{' '}
                <dd className="hero-metric-num">{TEACHER_INFO.fullMarkStudents}</dd>
              </div>
            </dl>
            <p className="home-en" lang="en" dir="ltr">
              <a href="./en/">Mukhtar Yassin is a Financial Literacy teacher who helps Tawjihi students in Jordan.</a>
            </p>
          </div>

          <div className="portrait-gallery-stage">
            <div className="portrait-arch-outer">
              <div className="portrait-arch-inner">
                <img
                  src={TEACHER_INFO.portraitHero}
                  srcSet="./images/teacher-portrait-560.webp 560w, ./images/teacher-portrait.webp 780w"
                  sizes="(max-width: 768px) 150px, 400px"
                  alt={`${TEACHER_INFO.name} — أستاذ الثقافة المالية والمحاسبة للتوجيهي في الأردن`}
                  fetchPriority="high"
                  width={780}
                  height={1171}
                  className="portrait-arch-img"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <nav className="goals" aria-labelledby="goals-title">
        <div className="container">
          <h2 id="goals-title">ماذا تريد أن تفعل اليوم؟</h2>
          <ul>
            {GOALS.map(({ href, icon: Icon, name, text }) => (
              <li key={href}>
                <a href={href}>
                  <Icon size={24} aria-hidden="true" />
                  <strong>{name}</strong> <small>{text}</small>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
