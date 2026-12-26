import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { TEACHER_INFO } from '../data/siteData';

const NAV_ITEMS = [
  { label: 'الرئيسية', href: '#top' },
  { label: 'السيرة الذاتية', href: '#cv' },
  { label: 'الحقيبة الإلكترونية', href: '#bag' },
  { label: 'شرح الدروس', href: '#lessons' },
  { label: 'الدورات الرسمية', href: '#courses' },
  { label: 'الأسئلة الشائعة', href: '#faq' },
  { label: 'التواصل', href: '#contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setScrollPct(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="scroll-progress-track" aria-hidden="true">
        <div className="scroll-progress-fill" style={{ width: `${scrollPct}%` }} />
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="brand">
            <div>
              <span className="brand-name">{TEACHER_INFO.name}</span>
              <span className="brand-tag">الثقافة المالية والمحاسبة • 17 عاماً خبرة</span>
            </div>
          </a>

          <nav className="nav-links" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} className="nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <a
              href={TEACHER_INFO.whatsappDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold"
              style={{ padding: '9px 16px', fontSize: '0.86rem' }}
            >
              <MessageCircle size={15} />
              <span>واتساب</span>
            </a>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <div className={`mobile-drawer ${open ? 'open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <a
            href={TEACHER_INFO.whatsappDirect}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-gold"
            onClick={() => setOpen(false)}
          >
            <MessageCircle size={16} />
            <span>راسل الأستاذ عبر واتساب</span>
          </a>
        </div>
      </header>
    </>
  );
}
