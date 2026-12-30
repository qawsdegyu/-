import { Fragment } from 'react';
import { BookOpenCheck, ChevronDown, ShieldCheck } from 'lucide-react';
import {
  FAQ_ITEMS,
  JO_UPDATED,
  TEACHER_INFO,
  VERIFIED_FACTS_EEAT,
  courseHours,
  coursePrice,
  courseUrl,
  jod,
} from '../data/siteData';

const PRICES: [id: string, name: string, generation: string][] = [
  ['c-foundation-2009', 'التأسيسية', '2009'],
  ['c-recorded-1-2009', 'المسجلة، الفصل الأول', '2009'],
  ['c-interactive-1-2009', 'التفاعلية، الفصل الأول', '2009'],
  ['c-takmeeli-2008-1', 'التكميلي، الفصل الأول', '2008'],
];

/** مقارنة سريعة داخل سؤال السعر. الجدول الكامل في صفحة دورات جو أكاديمي */
function PriceTable() {
  const caption = `الأسعار بالدينار الأردني (JOD) كما ظهرت على جو أكاديمي في ${JO_UPDATED.label}`;
  return (
    <div className="doc-table-wrap faq-table" tabIndex={0} role="region" aria-label="مقارنة أسعار الدورات">
      <table className="doc-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">الدورة</th>
            <th scope="col">الجيل</th>
            <th scope="col">الساعات</th>
            <th scope="col">السعر</th>
          </tr>
        </thead>
        <tbody>
          {PRICES.map(([id, name, generation]) => (
            <tr key={id}>
              <td>
                <a href={courseUrl(id)} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>
              </td>
              <td>{generation}</td>
              <td>{courseHours(id)}</td>
              <td>{coursePrice(id) ? jod(coursePrice(id)) : 'مجانية'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FaqAeoSection() {
  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="section-header-editorial">
          <div>
            <h2 className="section-title">أسئلة شائعة عن الأستاذ مختار ياسين والمادة</h2>
          </div>
          <p className="section-subtitle">
            اضغط على السؤال لترى الإجابة
          </p>
        </div>

        {/* بطاقة التعريف */}
        <article className="eeat-fact-card" aria-label="معلومات أساسية عن الأستاذ">
          <div className="eeat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="eeat-shield-box">
                <ShieldCheck size={24} color="#E6C372" />
              </div>
              <div>
                <h3 className="font-display" style={{ fontSize: '1.22rem', fontWeight: 900, color: '#FFFFFF' }}>
                  من هو الأستاذ مختار ياسين؟
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#E6C372', fontWeight: 600 }}>
                  معلومات أساسية للطلبة وأولياء الأمور
                </p>
              </div>
            </div>
            <span className="eeat-badge">
              <BookOpenCheck size={15} />
              <span>
                آخر تحديث: <time dateTime={JO_UPDATED.iso}>{JO_UPDATED.label}</time>
              </span>
            </span>
          </div>

          <p className="aeo-speakable-summary">
            الأستاذ <strong>مختار ياسين</strong> معلم أردني خبير في تدريس مادتي{' '}
            <strong>الثقافة المالية</strong> (لطلبة حقل الأعمال وطلبة حقل اللغات والقانون) و
            <strong>المحاسبة</strong> للتوجيهي، بخبرة <strong>17 سنة</strong>، يدرّس حالياً في{' '}
            <strong>مدارس سكاي الوطنية</strong> و<strong>مدارس ألفا الدولية</strong> و
            <strong>مدارس الشوف الدولية</strong> وعبر منصة <strong>جو أكاديمي</strong>، وقد
            خرّج أكثر من <strong>100 طالب من أوائل المملكة</strong> وأكثر من{' '}
            <strong>2,000 طالب حاصل على العلامة الكاملة</strong>.{' '}
            <a href="./about/">مصدر هذه الأرقام</a>
          </p>

          <details className="fact-fold">
            <summary>
              كل المعلومات <ChevronDown size={18} aria-hidden="true" />
            </summary>
          <dl className="eeat-dl-grid">
            {VERIFIED_FACTS_EEAT.map((row) => (
              <div key={row.term} className="eeat-dl-item">
                <dt className="eeat-dt">{row.term}</dt>
                <dd className="eeat-dd">{row.detail}</dd>
              </div>
            ))}
          </dl>
          </details>
        </article>

        {/* AEO Direct-Answer Q&A Cards */}
        <div className="faq-grid" aria-label="الأسئلة الشائعة والإجابات المباشرة">
          {FAQ_ITEMS.map((item) => (
            <details key={item.id} className="faq-card faq-fold">
              <summary>
                <h3 className="font-display faq-question">{item.question}</h3>
                <ChevronDown size={20} aria-hidden="true" />
              </summary>
              <p className="faq-direct-answer">{item.directAnswer}</p>
              {item.id === 'faq-8' && <PriceTable />}
              <p className="faq-supporting">{item.supportingFact}</p>
              <p className="faq-sources">
                المصدر:{' '}
                {item.sources.map(([label, href], i) => (
                  <Fragment key={href}>
                    {i > 0 && '، '}
                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      {label}
                    </a>
                  </Fragment>
                ))}
              </p>
            </details>
          ))}

          <article className="faq-card faq-cta-card">
            <div>
              <span className="eyebrow-gold" style={{ marginBottom: '10px' }}>
                لم تجد سؤالك؟
              </span>
              <h3 className="font-display" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '8px' }}>
                اسأل الأستاذ مختار ياسين
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'rgba(241, 245, 249, 0.84)', marginBottom: '18px' }}>
                اسأل عن مواعيد المراكز، بطاقات جو أكاديمي، أو الانضمام لقروبات جيل 2009 عبر
                واتساب.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <a
                href={TEACHER_INFO.whatsappDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold"
                style={{ flex: 1 }}
              >
                اسأل عبر واتساب
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
