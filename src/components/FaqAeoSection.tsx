import { BookOpenCheck, CheckCircle2, HelpCircle, ShieldCheck } from 'lucide-react';
import { FAQ_ITEMS, TEACHER_INFO, VERIFIED_FACTS_EEAT } from '../data/siteData';

export function FaqAeoSection() {
  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="section-header-editorial">
          <div>
            <span className="eyebrow-gold">إجابات مباشرة</span>
            <h2 className="section-title">أسئلة شائعة عن الأستاذ مختار ياسين والمادة</h2>
          </div>
          <p className="section-subtitle">
            إجابات دقيقة ومباشرة حول مسيرة الأستاذ مختار ياسين، المادة، المدارس، والحقيبة
            الإلكترونية لطلبة التوجيهي في الأردن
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
              <span>آخر تحديث: ديسمبر 2026</span>
            </span>
          </div>

          <p className="aeo-speakable-summary">
            الأستاذ <strong>مختار ياسين</strong> معلم أردني خبير في تدريس مادتي{' '}
            <strong>الثقافة المالية</strong> (لطلبة حقل الأعمال وطلبة حقل اللغات والقانون) و
            <strong>المحاسبة</strong> للتوجيهي، و<strong>مدقق منهاج الثقافة المالية في المركز الوطني لتطوير المناهج</strong>، بخبرة <strong>17 سنة</strong>، يدرّس حالياً في{' '}
            <strong>مدارس سكاي الوطنية</strong> و<strong>مدارس ألفا الدولية</strong> و
            <strong>مدارس الشوف الدولية</strong> وعبر منصة <strong>جو أكاديمي</strong>، وقد
            خرّج أكثر من <strong>100 طالب من أوائل المملكة</strong> وأكثر من{' '}
            <strong>2,000 طالب حاصل على العلامة الكاملة</strong>.
          </p>

          <dl className="eeat-dl-grid">
            {VERIFIED_FACTS_EEAT.map((row) => (
              <div key={row.term} className="eeat-dl-item">
                <dt className="eeat-dt">{row.term}</dt>
                <dd className="eeat-dd">{row.detail}</dd>
              </div>
            ))}
          </dl>
        </article>

        {/* AEO Direct-Answer Q&A Cards */}
        <div className="faq-grid" aria-label="الأسئلة الشائعة والإجابات المباشرة">
          {FAQ_ITEMS.map((item) => (
            <article key={item.id} className="faq-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                <HelpCircle
                  size={20}
                  color="#C99A3B"
                  style={{ flexShrink: 0, marginTop: '4px' }}
                />
                <h3 className="font-display faq-question">{item.question}</h3>
              </div>

              <p className="faq-direct-answer">{item.directAnswer}</p>

              <div className="faq-supporting">
                <CheckCircle2 size={15} color="#0E8D5E" style={{ flexShrink: 0 }} />
                <span>{item.supportingFact}</span>
              </div>
            </article>
          ))}

          <article className="faq-card faq-cta-card">
            <div>
              <span className="eyebrow-gold" style={{ marginBottom: '10px' }}>
                لم تجد سؤالك؟
              </span>
              <h3 className="font-display" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '8px' }}>
                تواصل مباشرة مع مكتب الأستاذ مختار ياسين
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'rgba(241, 245, 249, 0.84)', marginBottom: '18px' }}>
                اسأل عن مواعيد المراكز، بطاقات جو أكاديمي، أو الانضمام لقروبات جيل 2009 عبر
                الرقم المخصص للطلبة.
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
              <a href={TEACHER_INFO.phoneTel} className="btn btn-glass-dark" dir="ltr">
                {TEACHER_INFO.phone}
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
