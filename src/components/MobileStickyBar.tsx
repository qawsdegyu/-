import { FolderKanban, MessageCircle, Phone } from 'lucide-react';
import { TEACHER_INFO } from '../data/siteData';

export function MobileStickyBar() {
  return (
    <div className="mobile-sxo-bar" aria-label="اختصارات التواصل السريع على الجوال">
      <a href="#bag" className="mobile-sxo-btn">
        <FolderKanban size={17} />
        <span>الحقيبة</span>
      </a>
      <a
        href={TEACHER_INFO.whatsappDirect}
        target="_blank"
        rel="noopener noreferrer"
        className="mobile-sxo-btn mobile-sxo-whatsapp"
      >
        <MessageCircle size={17} />
        <span>واتساب</span>
      </a>
      <a href={TEACHER_INFO.phoneTel} className="mobile-sxo-btn mobile-sxo-call">
        <Phone size={17} />
        <span dir="ltr">{TEACHER_INFO.phone}</span>
      </a>
    </div>
  );
}
