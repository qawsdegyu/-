import type { ReactNode } from 'react';
import { BookOpen, ClipboardCheck, House, MessageCircle, Play } from 'lucide-react';
import { TEACHER_INFO } from '../data/siteData';

/** القائمة نفسها في كل صفحات الموقع. ما يبدأ بـ # قسم في الصفحة الرئيسية */
export const NAV: [name: string, path: string][] = [
  ['الدروس', '#lessons'],
  ['الأسئلة والامتحانات', 'questions/'],
  ['الفيديوهات', 'videos/'],
  ['أوراق العمل والكتاب', 'resources/'],
  ['الدورات', 'courses/'],
  ['عن الأستاذ', 'about/'],
];

/** root فارغ في الصفحة الرئيسية، فيبقى رابط القسم داخل الصفحة نفسها */
export const navHref = (root: string, path: string) => (root || path.startsWith('#') ? root + path : `./${path}`);

/** شريط الجوال السفلي: ثابت وبالترتيب نفسه في كل الصفحات */
export function TabBar({ root = '', path = '' }: { root?: string; path?: string }) {
  const tab = (name: string, href: string, icon: ReactNode, on: boolean) => (
    <a href={href} className="tabbar-item" aria-current={on ? 'page' : undefined}>
      {icon}
      <span>{name}</span>
    </a>
  );
  return (
    <nav className="tabbar no-print" aria-label="التنقل السريع">
      {tab('الرئيسية', root || '#top', <House size={20} aria-hidden="true" />, path === '')}
      {tab('الدروس', `${root}#lessons`, <BookOpen size={20} aria-hidden="true" />, /^(lessons|summaries)\//.test(path))}
      {tab('الأسئلة', navHref(root, 'questions/'), <ClipboardCheck size={20} aria-hidden="true" />, /^(questions|daily|book-answers)\//.test(path))}
      {tab('الفيديو', navHref(root, 'videos/'), <Play size={20} aria-hidden="true" />, path.startsWith('videos/'))}
      <a href={TEACHER_INFO.whatsappDirect} className="tabbar-item" target="_blank" rel="noopener noreferrer">
        <MessageCircle size={20} aria-hidden="true" />
        <span>اسأل</span>
      </a>
    </nav>
  );
}
