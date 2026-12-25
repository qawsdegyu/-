import { useState } from 'react';
import {
  AtSign,
  Check,
  Copy,
  ExternalLink,
  Facebook,
  GraduationCap,
  Instagram,
  MessageCircle,
  Phone,
  Youtube,
} from 'lucide-react';
import { SOCIAL_CHANNELS, TEACHER_INFO } from '../data/siteData';

const ICON_MAP: Record<string, typeof Youtube> = {
  whatsapp: MessageCircle,
  youtube: Youtube,
  instagram: Instagram,
  facebook: Facebook,
  threads: AtSign,
  joacademy: GraduationCap,
};

export function SocialHub() {
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(TEACHER_INFO.phone);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="section"
      style={{ background: 'var(--parchment)', borderTop: '1px solid var(--border-light)' }}
    >
      <div className="container">
        <div className="section-header-editorial">
          <div>
            <span className="eyebrow-gold">قنوات التواصل الرسمية والمجتمع الطلابي</span>
            <h2 className="section-title">تواصل مباشر مع الأستاذ مختار ياسين</h2>
          </div>
          <p className="section-subtitle">
            انضم لمجتمع الواتساب الخاص بجيل 2009 وتابع أحدث الشروحات والملخصات عبر
            جميع القنوات الرسمية
          </p>
        </div>

        <div className="social-grid">
          {SOCIAL_CHANNELS.map((channel) => {
            const Icon = ICON_MAP[channel.id] ?? ExternalLink;
            return (
              <article key={channel.id} className="social-card">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div
                      style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '14px',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                        background: channel.accentBg,
                        color: channel.brandColor,
                      }}
                    >
                      <Icon size={24} />
                    </div>
                    <div>
                      <h3 className="font-display" style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                        {channel.name}
                      </h3>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          color: channel.brandColor,
                          direction: 'ltr',
                          display: 'inline-block',
                        }}
                      >
                        {channel.handle}
                      </span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--ink-500)', marginTop: '14px' }}>
                    {channel.description}
                  </p>
                </div>

                <a
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ivory"
                  style={{ width: '100%' }}
                >
                  <span>{channel.ctaLabel}</span>
                  <ExternalLink size={15} />
                </a>
              </article>
            );
          })}
        </div>

        <div className="concierge-banner">
          <div>
            <span
              style={{
                display: 'inline-block',
                color: '#E6C372',
                fontWeight: 700,
                fontSize: '0.9rem',
                marginBottom: '6px',
              }}
            >
              الخط المباشر للطلبة والاستفسارات والتسجيل بالمراكز والدورات
            </span>
            <h3 className="font-display" style={{ fontSize: '1.48rem', fontWeight: 900 }}>
              مكتب الأستاذ مختار ياسين
            </h3>
            <div className="concierge-phone gold-gradient-text" style={{ marginTop: '6px' }}>
              {TEACHER_INFO.phone}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <a href={TEACHER_INFO.phoneTel} className="btn btn-gold">
              <Phone size={18} />
              <span>اتصال مباشر</span>
            </a>
            <a
              href={TEACHER_INFO.whatsappDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-emerald"
            >
              <MessageCircle size={18} />
              <span>واتساب مباشر</span>
            </a>
            <button
              type="button"
              className="btn btn-glass-dark"
              onClick={handleCopyPhone}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              <span>{copied ? 'تم نسخ الرقم' : 'نسخ الرقم'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
