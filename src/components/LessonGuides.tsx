import { SEMESTER_NAME, lessonsOf, unitsOf, type Semester } from '../seo/lessonIndex';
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
            دروس الفصلين الأول والثاني كلها: شرح مختصر وأمثلة محلولة وأسئلة، ومعها ملخص وبنك أسئلة لكل وحدة
          </p>
        </div>
        {([1, 2] as Semester[]).map((s) => (
          <div key={s} className="unit-semester">
            <h3>{SEMESTER_NAME[s]}</h3>
            <div className="unit-grid">
              {unitsOf(s).map((u) => (
                <div key={u.no} className="unit-card">
                  <h4>
                    {u.ordinal}: {u.short}
                  </h4>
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
          </div>
        ))}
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
