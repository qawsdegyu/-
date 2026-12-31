import { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ClipboardCheck, FileText, MonitorCheck } from 'lucide-react';
import { ONLINE_EXAMS } from '../data/siteData';
import { readProgress } from '../progress';
import { LESSON_INDEX, SEMESTER_NAME, STUDY_HOW, lessonsOf, unitOf, unitsOf, type Semester, type UnitNo } from '../seo/lessonIndex';
import { TOOLS } from '../seo/toolIndex';

const SEMESTERS: Semester[] = [1, 2];

/** خريطة الدروس: فصل، ثم وحدة، ثم درس */
export function LessonGuides() {
  const [semester, setSemester] = useState<Semester>(1);
  const [openUnit, setOpenUnit] = useState<UnitNo | 0>(1);
  const [done, setDone] = useState<string[]>([]);
  const [resume, setResume] = useState<(typeof LESSON_INDEX)[number]>();

  // القراءة بعد التحميل حتى تطابق الصفحة نسخة HTML الجاهزة، ومرة أخرى عند الرجوع إليها
  useEffect(() => {
    const load = () => {
      const p = readProgress();
      setDone(p.done);
      const at = LESSON_INDEX.findIndex((l) => l.slug === p.last);
      const next = at < 0 ? undefined : LESSON_INDEX.slice(at).find((l) => !p.done.includes(l.slug));
      setResume(next);
      if (next) {
        setSemester(unitOf(next.unit).semester);
        setOpenUnit(next.unit);
      }
    };
    const onShow = (e: PageTransitionEvent) => e.persisted && load();
    load();
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  return (
    <section id="lessons" className="section study" aria-labelledby="lessons-title">
      <div className="container">
        <div className="study-head">
          <h2 id="lessons-title" className="section-title">
            شرح دروس الثقافة المالية مجاناً
          </h2>
          <ol className="study-how" aria-label={STUDY_HOW.name}>
            {STUDY_HOW.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        {resume && (
          <a href={`./lessons/${resume.slug}/`} className="study-resume">
            <span>
              <small>أكمل من حيث وصلت</small>
              <strong>{resume.name}</strong>
            </span>
            <ArrowLeft size={22} aria-hidden="true" />
          </a>
        )}

        <div className="study-switch" role="group" aria-label="اختر الفصل">
          {SEMESTERS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={semester === s}
              onClick={() => {
                setSemester(s);
                setOpenUnit(unitsOf(s)[0].no);
              }}
            >
              {SEMESTER_NAME[s]}
            </button>
          ))}
        </div>

        {SEMESTERS.map((s) => (
          <div key={s} className="study-units" hidden={semester !== s}>
            {unitsOf(s).map((u) => {
              const lessons = lessonsOf(u.no);
              const finished = lessons.filter((l) => done.includes(l.slug)).length;
              const exam = ONLINE_EXAMS.find((e) => e.unit === u.no && !e.lessonKeys.length);
              return (
                <details key={u.no} className="study-unit" open={openUnit === u.no}>
                  <summary
                    onClick={(e) => {
                      e.preventDefault();
                      setOpenUnit(openUnit === u.no ? 0 : u.no);
                    }}
                  >
                    <span className="study-unit-no">{u.no}</span>{' '}
                    <h3>
                      <small>{u.ordinal}</small> {u.short}
                    </h3>{' '}
                    <span className="study-count">
                      {finished ? `${finished} من ${lessons.length}` : `${lessons.length} دروس`}
                    </span>
                    <ChevronDown size={20} aria-hidden="true" />
                  </summary>
                  <ol className="study-lessons">
                    {lessons.map((l, i) => {
                      const isDone = done.includes(l.slug);
                      return (
                        <li key={l.slug}>
                          <a href={`./lessons/${l.slug}/`} className={isDone ? 'is-done' : undefined}>
                            <b>{isDone ? <Check size={16} aria-label="أنهيته" /> : i + 1}</b>{' '}
                            <span>
                              <strong>{l.name}</strong> <small>{l.teaser}</small>
                            </span>
                            <ArrowLeft size={18} aria-hidden="true" />
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                  <div className="study-after">
                    <p>بعد إنهاء الوحدة:</p>
                    <a href={`./summaries/unit-${u.no}/`}>
                      <FileText size={17} aria-hidden="true" /> ملخص الوحدة
                    </a>
                    <a href={`./questions/unit-${u.no}/`}>
                      <ClipboardCheck size={17} aria-hidden="true" /> أسئلة الوحدة
                    </a>
                    {exam && (
                      <a href={exam.url} target="_blank" rel="noopener noreferrer">
                        <MonitorCheck size={17} aria-hidden="true" /> امتحان الوحدة على جو أكاديمي
                      </a>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        ))}

        <nav className="study-tools" aria-label="تدريب إضافي">
          <p>تدرّب أكثر:</p>
          <a href="./questions/#exam">امتحان تجريبي</a>
          {TOOLS.map((t) => (
            <a key={t.path} href={`./${t.path}`}>
              {t.name}
            </a>
          ))}
          <a href="./glossary/">قاموس المصطلحات</a>
          <a href="./semester-2/">دروس الفصل الثاني</a>
          <a href="./financial-literacy/">دليل المادة الكامل</a>
        </nav>
      </div>
    </section>
  );
}
