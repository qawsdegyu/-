import { UNITS, lessonsOf } from '../seo/lessonIndex';
import { TOOLS } from '../seo/toolIndex';

export function LessonGuides() {
  return (
    <section id="lessons" className="section" aria-labelledby="lessons-title">
      <div className="container">
        <div className="section-header-editorial">
          <h2 id="lessons-title" className="section-title">
            شرح دروس الثقافة المالية مجاناً
          </h2>
          <p className="section-subtitle">
            دروس الفصل الأول كلها: شرح مختصر وأمثلة محلولة وأسئلة، ومعها ملخص وبنك أسئلة لكل وحدة
          </p>
        </div>
        <div className="unit-grid">
          {UNITS.map((u) => (
            <div key={u.no} className="unit-card">
              <h3>
                {u.ordinal}: {u.short}
              </h3>
              <ol>
                {lessonsOf(u.no).map((l) => (
                  <li key={l.slug}>
                    <a href={`./lessons/${l.slug}/`}>{l.name}</a>
                  </li>
                ))}
              </ol>
              <p>
                <a href={`./summaries/unit-${u.no}/`}>ملخص الوحدة</a>
                <a href={`./questions/unit-${u.no}/`}>أسئلة الوحدة</a>
              </p>
            </div>
          ))}
        </div>
        <ul className="doc-cards">
          <li>
            <a href="./questions/">امتحان تجريبي</a>
            <span>أسئلة عشوائية بتصحيح فوري، ويسمّي لك الدروس التي تحتاج مراجعة.</span>
          </li>
          {TOOLS.map((t) => (
            <li key={t.path}>
              <a href={`./${t.path}`}>{t.name}</a>
              <span>{t.teaser}</span>
            </li>
          ))}
        </ul>
        <div className="doc-actions">
          <a href="./financial-literacy/" className="btn btn-obsidian">
            دليل المادة الكامل
          </a>
          <a href="./joacademy/" className="btn btn-ivory">
            قارن دورات جو أكاديمي وأسعارها
          </a>
        </div>
      </div>
    </section>
  );
}
