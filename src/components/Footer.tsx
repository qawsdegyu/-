import { SCHOOLS, TEACHER_INFO } from '../data/siteData';

const STUDY_LINKS = [
  ['دليل الثقافة المالية', 'financial-literacy/'],
  ['بنك الأسئلة والامتحان التجريبي', 'questions/'],
  ['سؤال اليوم', 'daily/'],
  ['كتاب المادة وأوراق العمل والدوسية', 'worksheets/'],
  ['فيديوهات الدروس', 'videos/'],
  ['قاموس المصطلحات', 'glossary/'],
  ['وحدات الفصل الثاني', 'semester-2/'],
  ['أسعار دورات جو أكاديمي (Pricing)', 'courses/#pricing'],
  ['English', 'en/'],
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-title">{TEACHER_INFO.name}</div>
            <p style={{ maxWidth: '390px', fontSize: '0.92rem', lineHeight: 1.8 }}>
              خبرة 17 عاماً في تدريس الثقافة المالية والمحاسبة لطلبة التوجيهي، يدرّس في المدارس
              الخاصة والمراكز الثقافية ومنصة جو أكاديمي.
            </p>
          </div>

          <div>
            <div className="footer-title">أقسام الصفحة</div>
            <ul className="footer-links">
              <li>
                <a href="#top">الرئيسية</a>
              </li>
              <li>
                <a href="#lessons">الدروس</a>
              </li>
              <li>
                <a href="#bag">أوراق العمل والامتحانات والكتاب</a>
              </li>
              <li>
                <a href="#courses">دورات جو أكاديمي</a>
              </li>
              <li>
                <a href="#faq">الأسئلة الشائعة</a>
              </li>
            </ul>
          </div>

          <div>
            <div className="footer-title">ادرس مجاناً</div>
            <ul className="footer-links">
              {STUDY_LINKS.map(([name, path]) => (
                <li key={path}>
                  <a href={`/${path}`}>{name}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="footer-title">المدارس والتواصل</div>
            <ul className="footer-links">
              {SCHOOLS.map((school) => (
                <li key={school.id}>{school.name}</li>
              ))}
              <li>
                <a href="/about/">عن الأستاذ مختار ياسين</a>
              </li>
              <li>
                <a href="/contact/">كل طرق التواصل (Contact)</a>
              </li>
              <li style={{ marginTop: '8px' }}>
                <a
                  href={TEACHER_INFO.whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#E6C372', fontWeight: 800 }}
                >
                  راسل الأستاذ عبر واتساب
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 {TEACHER_INFO.name} — جميع الحقوق محفوظة
          </span>
          <span>الثقافة المالية (حقل الأعمال • حقل اللغات والقانون) والمحاسبة</span>
        </div>
      </div>
    </footer>
  );
}
