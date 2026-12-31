import { useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Check,
  Compass,
  ExternalLink,
  GraduationCap,
  MessageCircle,
} from 'lucide-react';
import {
  CAREER_MILESTONES,
  METHODOLOGY_PILLARS,
  SCHOOLS,
  SUBJECT_TRACKS,
  TEACHER_INFO,
} from '../data/siteData';

type CvTab = 'timeline' | 'schools' | 'methodology';

const SCORECARD_ITEMS = [
  { label: 'خبرة التدريس التخصصي (17 سنة)', value: '17 عاماً', width: '98%' },
  { label: 'تخريج أوائل المملكة', value: '+100 طالب', width: '94%' },
  { label: 'العلامات الكاملة في الثقافة المالية', value: '+2,000 طالب', width: '96%' },
  { label: 'المتابعة الرقمية على جو أكاديمي', value: `${TEACHER_INFO.joAcademyFollowers} متابع`, width: '92%' },
];

export function CareerCVShowcase() {
  const [activeTab, setActiveTab] = useState<CvTab>('timeline');

  return (
    <section id="cv" className="section">
      <div className="container">
        <div className="section-header-editorial">
          <div>
            <span className="eyebrow-gold">الملف المهني والسيرة الذاتية التنفيذية</span>
            <h2 className="section-title">من هو الأستاذ مختار ياسين؟</h2>
          </div>
          <p className="section-subtitle">
            {TEACHER_INFO.nccdRole}، وأستاذ الثقافة المالية والمحاسبة لطلبة التوجيهي في الأردن بخبرة{' '}
            {TEACHER_INFO.experienceYears} سنة في مدارس سكاي الوطنية وألفا الدولية والشوف الدولية ومنصة جو أكاديمي.{' '}
            <a href="./about/#methodology" style={{ fontWeight: 700, color: 'var(--sapphire-600)' }}>
              مصادر الأرقام ومنهجية التوثيق
            </a>
          </p>
        </div>

        <div className="cv-dossier-grid">
          <aside className="cv-sidebar-card" aria-label="بطاقة السيرة المختصرة">
            <div className="cv-avatar-header">
              <img
                src={TEACHER_INFO.portraitJoAcademy}
                alt={TEACHER_INFO.name}
                className="cv-avatar-img"
                width={240}
                height={240}
                loading="lazy"
              />
              <div>
                <h3 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {TEACHER_INFO.name}
                </h3>
                <p style={{ color: '#E6C372', fontSize: '0.86rem', fontWeight: 700 }}>
                  {TEACHER_INFO.headline}
                </p>
              </div>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'rgba(241, 245, 249, 0.86)', marginBottom: '14px' }}>
              {TEACHER_INFO.bioMain}
            </p>

            <div className="hero-quote-rule">
              <p className="hero-quote-text">{TEACHER_INFO.quote}</p>
            </div>

            <div
              style={{
                padding: '10px 14px',
                borderRadius: '12px',
                background: 'rgba(230, 195, 114, 0.12)',
                border: '1px solid rgba(230, 195, 114, 0.34)',
                color: '#E6C372',
                fontSize: '0.84rem',
                fontWeight: 700,
                marginBottom: '20px',
                lineHeight: 1.6,
              }}
            >
              <div>{TEACHER_INFO.role}</div>
              <div style={{ color: '#F8FAFC', fontWeight: 600, fontSize: '0.8rem', marginTop: '4px' }}>
                {TEACHER_INFO.nccdRole}
              </div>
            </div>

            <div className="cv-scorecard">
              {SCORECARD_ITEMS.map((item) => (
                <div key={item.label} className="cv-score-row">
                  <div className="cv-score-top">
                    <span style={{ color: 'rgba(226, 232, 240, 0.82)' }}>{item.label}</span>
                    <span style={{ color: '#E6C372' }}>{item.value}</span>
                  </div>
                  <div className="cv-progress-track">
                    <div className="cv-progress-bar" style={{ width: item.width }} />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gap: '10px' }}>
              <a
                href={TEACHER_INFO.joAcademyProfile}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold"
                style={{ width: '100%' }}
              >
                <span>ملف الأستاذ على جو أكاديمي</span>
                <ExternalLink size={15} />
              </a>
              <a
                href={TEACHER_INFO.whatsappDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-glass-dark"
                style={{ width: '100%' }}
              >
                <MessageCircle size={15} />
                <span>راسل الأستاذ عبر واتساب</span>
              </a>
            </div>
          </aside>

          <div className="cv-main-panel">
            <div className="cv-tabs-bar" role="tablist" aria-label="أقسام السيرة الذاتية">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'timeline'}
                className={`cv-tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
                onClick={() => setActiveTab('timeline')}
              >
                <Briefcase size={17} />
                <span>المسيرة والخبرة (١٧ عاماً)</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'schools'}
                className={`cv-tab-btn ${activeTab === 'schools' ? 'active' : ''}`}
                onClick={() => setActiveTab('schools')}
              >
                <Building2 size={17} />
                <span>المدارس الحالية والتخصصات</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'methodology'}
                className={`cv-tab-btn ${activeTab === 'methodology' ? 'active' : ''}`}
                onClick={() => setActiveTab('methodology')}
              >
                <Compass size={17} />
                <span>منهجية العلامة الكاملة</span>
              </button>
            </div>

            <div hidden={activeTab !== 'timeline'}>
              <p
                style={{
                  color: 'var(--ink-700)',
                  marginBottom: '24px',
                  fontSize: '0.98rem',
                }}
              >
                {TEACHER_INFO.bioSecondary}
              </p>

              <div className="timeline-list">
                {CAREER_MILESTONES.map((ms) => (
                  <article key={ms.id} className="timeline-item">
                    <span className="timeline-dot" aria-hidden="true" />
                    <span className="timeline-period">{ms.period}</span>
                    <h3
                      className="font-display"
                      style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--ink-900)', marginBottom: '4px' }}
                    >
                      {ms.title}
                    </h3>
                    <div
                      style={{
                        fontSize: '0.86rem',
                        fontWeight: 700,
                        color: 'var(--sapphire-600)',
                        marginBottom: '8px',
                      }}
                    >
                      {ms.place}
                    </div>
                    <p style={{ fontSize: '0.92rem', color: 'var(--ink-500)' }}>
                      {ms.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div hidden={activeTab !== 'schools'}>
              <h3
                className="font-display"
                style={{
                  fontSize: '1.18rem',
                  fontWeight: 800,
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Building2 size={20} color="#C99A3B" />
                <span>المدارس الخاصة التي يدرّس بها حالياً</span>
              </h3>

              <div className="schools-strip">
                {SCHOOLS.map((school) => (
                  <article key={school.id} className="school-editorial-card">
                    <div className="school-num">{school.code}</div>
                    <h4 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: '4px' }}>
                      {school.name}
                    </h4>
                    <p style={{ fontSize: '0.82rem', color: 'rgba(226, 232, 240, 0.78)' }}>
                      {school.role}
                    </p>
                  </article>
                ))}
              </div>

              <h3
                className="font-display"
                style={{
                  fontSize: '1.18rem',
                  fontWeight: 800,
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <GraduationCap size={20} color="#1D57C2" />
                <span>المباحث والحقول الدراسية</span>
              </h3>

              <div className="tracks-bento">
                {SUBJECT_TRACKS.map((track) => (
                  <article key={track.id} className="track-bento-card">
                    <span
                      className="eyebrow-gold"
                      style={{ marginBottom: '10px', fontSize: '0.78rem' }}
                    >
                      {track.audience}
                    </span>
                    <h4
                      className="font-display"
                      style={{ fontSize: '1.16rem', fontWeight: 800, marginBottom: '8px' }}
                    >
                      {track.title}
                    </h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--ink-500)', marginBottom: '14px' }}>
                      {track.description}
                    </p>
                    <ul
                      style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: 0,
                        display: 'grid',
                        gap: '7px',
                      }}
                    >
                      {track.highlights.map((h) => (
                        <li
                          key={h}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.87rem',
                            fontWeight: 700,
                            color: 'var(--ink-700)',
                          }}
                        >
                          <Check size={16} color="#0E8D5E" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            <div hidden={activeTab !== 'methodology'}>
              <div className="pillars-grid">
                {METHODOLOGY_PILLARS.map((pillar) => (
                  <article key={pillar.number} className="pillar-card">
                    <div className="pillar-num">{pillar.number}</div>
                    <h3
                      className="font-display"
                      style={{ fontSize: '1.14rem', fontWeight: 800, marginBottom: '8px' }}
                    >
                      {pillar.title}
                    </h3>
                    <p style={{ fontSize: '0.92rem', color: 'var(--ink-500)' }}>
                      {pillar.description}
                    </p>
                  </article>
                ))}
              </div>

              <div
                style={{
                  marginTop: '22px',
                  padding: '20px 22px',
                  borderRadius: '18px',
                  background: 'var(--gold-100)',
                  border: '1px solid var(--border-gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '14px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Award size={26} color="#9F7422" />
                  <div>
                    <div className="font-display" style={{ fontWeight: 800, color: 'var(--ink-900)' }}>
                      هدفنا معك: العلامة الكاملة في الثقافة المالية والمحاسبة
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-700)' }}>
                      ابدأ الآن بتطبيق الحقيبة الإلكترونية واختبار نفسك درساً بدرس
                    </div>
                  </div>
                </div>
                <a href="#bag" className="btn btn-obsidian">
                  افتح الحقيبة الإلكترونية
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
