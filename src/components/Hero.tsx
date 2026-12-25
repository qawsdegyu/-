import { Award, ClipboardCheck, FileText, FolderKanban, HelpCircle, MessageCircle, Sparkles } from 'lucide-react';
import { TEACHER_INFO } from '../data/siteData';

interface HeroProps {
  onOpenBagTab: (tab: 'worksheets' | 'exams' | 'videos' | 'textbook') => void;
}

export function Hero({ onOpenBagTab }: HeroProps) {
  return (
    <>
      <section id="top" className="hero-stage">
      <div className="hero-architectural-grid" aria-hidden="true" />
      <div className="container hero-inner">
        <div>
          <div className="hero-kicker">
            <Sparkles size={15} />
            <span>{TEACHER_INFO.badge}</span>
          </div>

          <h1 className="hero-title">{TEACHER_INFO.name}</h1>
          <p className="hero-role gold-gradient-text">{TEACHER_INFO.luxuryTagline}</p>
          <p
            style={{
              fontSize: '0.96rem',
              fontWeight: 700,
              color: 'rgba(241, 245, 249, 0.92)',
              marginBottom: '16px',
            }}
          >
            {TEACHER_INFO.nccdRole}
          </p>

          <div className="hero-quote-rule">
            <p className="hero-quote-text">{TEACHER_INFO.quote}</p>
          </div>

          <div className="hero-metrics-inline" aria-label="أرقام ومؤشرات التميز">
            <div className="hero-metric-item">
              <div className="hero-metric-num">١٧ سنة</div>
              <div className="hero-metric-lbl">خبرة في تدريس التوجيهي</div>
            </div>
            <div className="hero-metric-item">
              <div className="hero-metric-num">+100</div>
              <div className="hero-metric-lbl">طالب من أوائل المملكة</div>
            </div>
            <div className="hero-metric-item">
              <div className="hero-metric-num">+2,000</div>
              <div className="hero-metric-lbl">علامة كاملة بالثقافة المالية</div>
            </div>
          </div>

          <div className="hero-ctas">
            <a href="#cv" className="btn btn-gold">
              <Award size={18} />
              <span>استعراض السيرة الذاتية</span>
            </a>
            <a href="#bag" className="btn btn-glass-dark">
              <FolderKanban size={18} />
              <span>الحقيبة الإلكترونية</span>
            </a>
            <a
              href={TEACHER_INFO.whatsappCommunity}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-emerald"
            >
              <MessageCircle size={18} />
              <span>قروب الواتساب</span>
            </a>
          </div>
        </div>

        <div className="portrait-gallery-stage">
          <div className="portrait-arch-outer">
            <div className="portrait-arch-inner">
              <img
                src={TEACHER_INFO.portraitHero}
                srcSet="./images/teacher-portrait-560.webp 560w, ./images/teacher-portrait.webp 780w"
                sizes="(max-width: 480px) 88vw, 400px"
                alt={`${TEACHER_INFO.name} — أستاذ الثقافة المالية والمحاسبة للتوجيهي في الأردن`}
                fetchPriority="high"
                width={780}
                height={1171}
                className="portrait-arch-img"
              />
              <div className="portrait-nameplate">
                <div>
                  <div className="font-display" style={{ fontWeight: 800, fontSize: '1rem', color: '#FFFFFF' }}>
                    {TEACHER_INFO.name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#E6C372', fontWeight: 600 }}>
                    مدقق منهاج الثقافة المالية • جو أكاديمي
                  </div>
                </div>
                <span
                  style={{
                    padding: '5px 10px',
                    borderRadius: '8px',
                    background: 'rgba(230, 195, 114, 0.16)',
                    border: '1px solid rgba(230, 195, 114, 0.4)',
                    color: '#E6C372',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  جيل 2009
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div className="sxo-intent-bar" aria-label="اختصارات البحث السريع">
      <div className="container sxo-intent-inner">
        <span className="sxo-intent-label">ماذا تبحث عنه الآن؟</span>
        <div className="sxo-intent-pills">
          <a href="#courses" className="sxo-intent-pill">
            <Sparkles size={14} color="#E6C372" />
            <span>دورة التأسيس المجانية (2009)</span>
          </a>
          <a
            href="#bag"
            className="sxo-intent-pill"
            onClick={() => onOpenBagTab('worksheets')}
          >
            <FileText size={14} color="#60A5FA" />
            <span>أوراق العمل</span>
          </a>
          <a
            href="#bag"
            className="sxo-intent-pill"
            onClick={() => onOpenBagTab('exams')}
          >
            <ClipboardCheck size={14} color="#34D399" />
            <span>امتحانات جو أكاديمي</span>
          </a>
          <a
            href="#bag"
            className="sxo-intent-pill"
            onClick={() => onOpenBagTab('textbook')}
          >
            <FolderKanban size={14} color="#E6C372" />
            <span>الكتاب المدرسي</span>
          </a>
          <a href="#faq" className="sxo-intent-pill">
            <HelpCircle size={14} color="#E6C372" />
            <span>أسئلة شائعة عن المادة والأستاذ</span>
          </a>
        </div>
      </div>
    </div>
    </>
  );
}
