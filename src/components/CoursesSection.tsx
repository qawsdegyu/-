import { useMemo, useState } from 'react';
import { Clock, ExternalLink, Sparkles } from 'lucide-react';
import { JO_ACADEMY_COURSES, JO_COURSES_COUNT, TEACHER_INFO } from '../data/siteData';

type CourseFilter = 'all' | '2009' | 'takhassus' | 'takmeeli';

/** ما يظهر قبل الضغط على «عرض كل الدورات» */
const SHOWN = 3;

const FILTERS: { id: CourseFilter; label: string }[] = [
  { id: 'all', label: `جميع الدورات (${JO_ACADEMY_COURSES.length})` },
  { id: '2009', label: 'توجيهي جيل 2009 والتأسيس' },
  { id: 'takhassus', label: 'برنامج المدارس' },
  { id: 'takmeeli', label: 'دورات التكميلي 2008' },
];

export function CoursesSection() {
  const [filter, setFilter] = useState<CourseFilter>('all');
  const [showAll, setShowAll] = useState(false);

  const featuredCourse = JO_ACADEMY_COURSES.find((c) => c.isFeatured);

  const regularCourses = useMemo(() => {
    const base =
      filter === 'all'
        ? JO_ACADEMY_COURSES.filter((c) => !c.isFeatured)
        : JO_ACADEMY_COURSES.filter((c) => c.category === filter);
    return base;
  }, [filter]);

  return (
    <section id="courses" className="section">
      <div className="container">
        <div className="section-header-editorial">
          <div>
            <h2 className="section-title">دورات الأستاذ على جو أكاديمي</h2>
          </div>
          <p className="section-subtitle">
            ابدأ بالدورة التأسيسية المجانية، ثم انتقل إلى الدورات التفاعلية المباشرة أو
            المسجلة حسب جدولك الدراسي
          </p>
        </div>

        {filter === 'all' && featuredCourse && (
          <article className="featured-course-banner">
            <div className="featured-course-content">
              <div>
                <span
                  className="eyebrow-gold"
                  style={{
                    background: 'rgba(14, 141, 94, 0.2)',
                    color: '#6EE7B7',
                    borderColor: 'rgba(110, 231, 183, 0.35)',
                  }}
                >
                  <Sparkles size={14} />
                  <span>بوابة الانطلاقة الموصى بها • مجانية لجيل 2009</span>
                </span>
                <h3
                  className="font-display"
                  style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.9rem)', fontWeight: 900, marginBottom: '10px' }}
                >
                  {featuredCourse.title}
                </h3>
                <p style={{ color: 'rgba(241, 245, 249, 0.85)', fontSize: '0.96rem' }}>
                  حصة تأسيسية شاملة تضعك على الطريق الصحيح قبل البدء بمنهاج الثقافة
                  المالية للتوجيهي — متاحة مجاناً لجميع طلبة المملكة عبر جو أكاديمي.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
                <a
                  href={featuredCourse.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-gold"
                >
                  <Sparkles size={17} />
                  <span>سجّل مجاناً الآن</span>
                  <ExternalLink size={15} />
                </a>
                <span style={{ color: '#E6C372', fontWeight: 700, fontSize: '0.92rem' }}>
                  المدة: {featuredCourse.duration} • {featuredCourse.price}
                </span>
              </div>
            </div>

            <div className="featured-course-media">
              <img
                src={featuredCourse.cover}
                alt={featuredCourse.title}
                width={1100}
                height={654}
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '26px',
          }}
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`bag-tab ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="cards-grid-3">
          {regularCourses.map((course, i) => (
            <article key={course.id} className="course-card" hidden={!showAll && i >= SHOWN}>
              <div className="course-cover-wrap">
                <img
                  src={course.cover}
                  alt={course.title}
                  width={course.cover.includes('foundation') ? 1100 : 800}
                  height={course.cover.includes('foundation') ? 654 : course.cover.includes('recorded') ? 462 : 435}
                  loading="lazy"
                  decoding="async"
                  className="course-cover-img"
                />
                <span className={`course-badge ${course.isFree ? 'free' : ''}`}>
                  {course.badge}
                </span>
              </div>

              <div
                style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px',
                  flex: 1,
                }}
              >
                <h3
                  className="font-display"
                  style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--ink-900)' }}
                >
                  {course.title}
                </h3>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      fontSize: '0.86rem',
                      color: 'var(--ink-500)',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border-light)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Clock size={15} />
                      <span>{course.duration}</span>
                    </span>
                    <data
                      value={course.isFree ? '0' : course.price.replace(/[^\d.]/g, '') || '0'}
                      className="font-display"
                      style={{ fontWeight: 800, color: 'var(--ink-900)', fontSize: '1rem' }}
                    >
                      {course.price}
                    </data>
                  </div>

                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn ${course.isFree ? 'btn-emerald' : 'btn-obsidian'}`}
                    style={{ width: '100%', marginTop: '14px' }}
                  >
                    {course.isFree && <Sparkles size={16} />}
                    <span>{course.isFree ? 'سجّل مجاناً الآن' : 'تفاصيل الدورة والتسجيل'}</span>
                    <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="section-more">
          {!showAll && regularCourses.length > SHOWN && (
            <button type="button" className="btn btn-obsidian" onClick={() => setShowAll(true)}>
              عرض كل الدورات هنا ({regularCourses.length})
            </button>
          )}
          <a href="./courses/#comparison" className="btn btn-ivory">
            جدول الأسعار والمقارنة الكاملة ({JO_ACADEMY_COURSES.length} باقات)
          </a>
          <a
            href={TEACHER_INFO.joAcademyProfile}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ivory"
          >
            <span>صفحة الأستاذ على جو أكاديمي ({JO_COURSES_COUNT} دورة)</span>
            <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
