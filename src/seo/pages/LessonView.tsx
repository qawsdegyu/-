import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Download, FileText, MessageCircle, Play, Sparkles, X } from 'lucide-react';
import { ONLINE_EXAMS, TEACHER_INFO, WORKSHEETS } from '../../data/siteData';
import { KIND_LABEL, clock, videosFor, watchUrl } from '../../data/videos';
import { OFFICIAL } from '../../data/official';
import { SEMESTER_NAME, lessonsOf, unitOf } from '../lessonIndex';
import { LESSON_PAGES, type LessonPage } from '../lessons';
import { Ext } from '../kit';
import { questionsOf } from '../questions';
import { KEY_POINTS } from '../summaries';
import { toolsFor } from '../toolIndex';
import { GUIDE_CRUMB, Shell, VideoEmbed, asset } from './Shell';
import type { PageCtx } from './types';

/** نص الدرس مكتوب عناوين h2 متتالية؛ هنا يصبح كل عنوان مع ما تحته بطاقة */
function toCards(body: ReactNode): ReactNode[][] {
  const flat = (node: ReactNode): ReactNode[] =>
    Children.toArray(node).flatMap((n) =>
      isValidElement(n) && n.type === Fragment ? flat((n as ReactElement<{ children?: ReactNode }>).props.children) : [n]
    );
  const cards: ReactNode[][] = [];
  for (const node of flat(body)) {
    if (!cards.length || (isValidElement(node) && node.type === 'h2')) cards.push([]);
    cards[cards.length - 1].push(node);
  }
  return cards;
}

export function LessonView({ ctx, lesson }: { ctx: PageCtx; lesson: LessonPage }) {
  const { root } = ctx;
  const unit = unitOf(lesson.unit);
  const semester = SEMESTER_NAME[unit.semester];
  // التنقل داخل الفصل نفسه، لأن لكل فصل كتاباً وامتحاناً
  const siblings = LESSON_PAGES.filter((l) => unitOf(l.unit).semester === unit.semester);
  const i = siblings.indexOf(lesson);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const unitLessons = lessonsOf(lesson.unit);
  const [main, ...others] = videosFor(lesson.key);
  const exams = ONLINE_EXAMS.filter((e) => e.lessonKeys.includes(lesson.key) || (e.unit === lesson.unit && !e.lessonKeys.length));
  const sheets = WORKSHEETS.filter((w) => w.lessonKeys.includes(lesson.key));
  const tools = toolsFor(lesson.key);
  const questions = questionsOf(lesson.key).length;
  const questionsUrl = `${root}questions/unit-${lesson.unit}/#${lesson.slug}`;
  const image = `${root}images/lessons/${lesson.slug}.webp`;

  return (
    <Shell
      ctx={ctx}
      lesson
      toc={false}
      parents={[GUIDE_CRUMB]}
      crumb={lesson.name}
      h1={lesson.h1}
      answer={lesson.answer}
      kicker={
        <>
          <Sparkles size={15} aria-hidden="true" /> {unit.ordinal} • {lesson.ordinal}
        </>
      }
      byline={
        <>
          الثقافة المالية، الصف الثاني عشر، {semester}.{' '}
          {ctx.reviewedLabel && `راجعه الأستاذ مختار ياسين في ${ctx.reviewedLabel}. `}
        </>
      }
      extra={
        <>
          <dl className="hero-metrics-inline doc-metrics">
            <div className="hero-metric-item">
              <dt className="hero-metric-lbl">ترتيب الدرس في الوحدة</dt>
              <dd className="hero-metric-num">
                {unitLessons.findIndex((l) => l.slug === lesson.slug) + 1} من {unitLessons.length}
              </dd>
            </div>
            <div className="hero-metric-item">
              <dt className="hero-metric-lbl">أسئلة مع الإجابات</dt>
              <dd className="hero-metric-num">{questions}</dd>
            </div>
            {main?.duration ? (
              <div className="hero-metric-item">
                <dt className="hero-metric-lbl">مدة الفيديو</dt>
                <dd className="hero-metric-num">{clock(main.duration)}</dd>
              </div>
            ) : (
              <div className="hero-metric-item">
                <dt className="hero-metric-lbl">أفكار رئيسية</dt>
                <dd className="hero-metric-num">{KEY_POINTS[lesson.key].length}</dd>
              </div>
            )}
          </dl>
          <div className="hero-ctas">
            <a href={questionsUrl} className="btn btn-gold">
              <ClipboardCheck size={18} aria-hidden="true" /> حل أسئلة الدرس
            </a>
            <a href="#summary" className="btn btn-glass-dark">
              <FileText size={18} aria-hidden="true" /> الملخص المصور
            </a>
            <Ext href={TEACHER_INFO.whatsappDirect} className="btn btn-emerald">
              <MessageCircle size={18} aria-hidden="true" /> اسأل الأستاذ
            </Ext>
          </div>
        </>
      }
      media={
        main ? (
          <figure className="lesson-stage">
            <VideoEmbed id={main.id} title={`${main.title} مع الأستاذ مختار ياسين`} />
            <figcaption>
              <span>
                <strong>{main.title}</strong>
                <small>{KIND_LABEL[main.kind]} مع الأستاذ مختار ياسين</small>
              </span>
              <Ext href={watchUrl(main.id)}>على يوتيوب</Ext>
            </figcaption>
          </figure>
        ) : (
          <div className="portrait-gallery-stage lesson-portrait">
            <div className="portrait-arch-outer">
              <div className="portrait-arch-inner">
                <img
                  src={asset(root, './images/teacher-portrait-560.webp')}
                  alt={TEACHER_INFO.name}
                  width={560}
                  height={841}
                  className="portrait-arch-img"
                />
              </div>
            </div>
          </div>
        )
      }
    >
      <div className="lesson-grid">
        <aside className="lesson-side">
          <nav className="lesson-unit" aria-label={`دروس ${unit.ordinal}`}>
            <p className="lesson-unit-no">{unit.ordinal}</p>
            <p className="lesson-unit-name">{unit.name}</p>
            <ol>
              {unitLessons.map((l) => (
                <li key={l.slug}>
                  <a href={`${root}lessons/${l.slug}/`} aria-current={l.slug === lesson.slug ? 'page' : undefined}>
                    {l.name}
                  </a>
                </li>
              ))}
            </ol>
            <div className="lesson-unit-links">
              <a href={`${root}summaries/unit-${lesson.unit}/`}>ملخص الوحدة</a>
              <a href={`${root}questions/unit-${lesson.unit}/`}>أسئلة الوحدة</a>
            </div>
          </nav>
          <div data-toc="side" />
        </aside>

        <div className="lesson-main">
          {toCards(lesson.body).map((card, n) => (
            <section key={n} className="lesson-card">
              {card}
            </section>
          ))}

          {others.length > 0 && (
            <section className="lesson-card">
              <h2>فيديوهات أخرى على الدرس</h2>
              <ul className="lesson-videos">
                {others.map((v) => (
                  <li key={v.id}>
                    <Ext href={watchUrl(v.id)}>
                      <span className="lesson-video-img">
                        <img
                          src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}
                          alt={`صورة فيديو ${v.title}`}
                          width={320}
                          height={180}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="lesson-video-play">
                          <Play size={18} fill="currentColor" aria-hidden="true" />
                        </span>
                      </span>
                      <strong>{v.title}</strong>
                      <small>
                        {KIND_LABEL[v.kind]}
                        {v.duration && ` • ${clock(v.duration)}`}
                      </small>
                    </Ext>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="lesson-card lesson-summary">
            <div>
              <h2 id="summary">ملخص مصور للدرس</h2>
              <ul className="lesson-points">
                {KEY_POINTS[lesson.key].map((p) => (
                  <li key={p}>
                    <Check size={18} aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="doc-actions">
                <a href={image} download className="btn btn-obsidian">
                  <Download size={17} aria-hidden="true" /> نزّل الملخص صورة
                </a>
              </div>
            </div>
            <img
              src={image}
              alt={`ملخص درس ${lesson.name}: ${KEY_POINTS[lesson.key][0]}`}
              width={1080}
              height={1350}
              loading="lazy"
              decoding="async"
            />
          </section>

          <section className="lesson-card">
            <h2>أخطاء شائعة في درس {lesson.name}</h2>
            <ul className="lesson-mistakes">
              {lesson.mistakes.map((m) => (
                <li key={m}>
                  <X size={18} aria-hidden="true" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="lesson-card lesson-quiz">
            <h2>اختبر نفسك</h2>
            <p>أجب في ذهنك أولاً، ثم اضغط على السؤال لترى الإجابة.</p>
            {lesson.quiz.map((item, n) => (
              <details key={item.q} className="doc-quiz">
                <summary>
                  <b>{n + 1}</b>
                  <span>{item.q}</span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
            <div className="doc-actions">
              <a href={questionsUrl} className="btn btn-gold">
                أسئلة اختيار من متعدد على الدرس
              </a>
              {tools.map((t) => (
                <a key={t.path} href={root + t.path} className="btn btn-glass-dark">
                  {t.name}
                </a>
              ))}
              {exams.map((e) => (
                <Ext key={e.id} href={e.url} className="btn btn-glass-dark">
                  {e.title} على جو أكاديمي
                </Ext>
              ))}
            </div>
          </section>

          {sheets.length > 0 && (
            <section className="lesson-card">
              <h2>أوراق عمل على هذا الدرس (PDF)</h2>
              <ul className="lesson-files">
                {sheets.map((w) => (
                  <li key={w.id}>
                    <Ext href={w.url}>
                      <FileText size={20} aria-hidden="true" />
                      <span>{w.title}</span>
                    </Ext>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="lesson-faq">
            <h2>أسئلة شائعة</h2>
            <div className="faq-grid">
              {lesson.faq.map((f) => (
                <div key={f.q} className="faq-card">
                  <h3 className="faq-question">{f.q}</h3>
                  <p className="faq-direct-answer">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="lesson-refs">
            <h2>المراجع</h2>
            <ul>
              <li>
                <Ext href={unit.semester === 1 ? OFFICIAL.semester1 : OFFICIAL.semester2}>
                  كتاب الطالب: الثقافة المالية، الصف الثاني عشر، {semester} (PDF)
                </Ext>
                ، المركز الوطني لتطوير المناهج، الطبعة الثانية 2026.
              </li>
              {lesson.sources?.map((s) => (
                <li key={s.url}>
                  <Ext href={s.url}>{s.label}</Ext>، الموقع الرسمي.
                </li>
              ))}
            </ul>
            <p>الأمثلة والأسئلة في هذه الصفحة من إعداد الموقع، وليست منقولة من الكتاب.</p>
          </section>

          <nav className="lesson-pager" aria-label="التنقل بين الدروس">
            {prev && (
              <a href={`${root}lessons/${prev.slug}/`}>
                <ArrowRight size={20} aria-hidden="true" />
                <span>
                  <small>الدرس السابق</small>
                  {prev.name}
                </span>
              </a>
            )}
            <a href={next ? `${root}lessons/${next.slug}/` : `${root}questions/`} className="next">
              <span>
                <small>{next ? 'الدرس التالي' : 'أنهيت الفصل؟'}</small>
                {next ? next.name : 'جرّب الامتحان التجريبي'}
              </span>
              <ArrowLeft size={20} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </div>

      <nav className="mobile-sxo-bar no-print" aria-label="روابط سريعة">
        <a href={questionsUrl} className="mobile-sxo-btn">
          <ClipboardCheck size={16} aria-hidden="true" /> الأسئلة
        </a>
        <Ext href={TEACHER_INFO.whatsappDirect} className="mobile-sxo-btn mobile-sxo-whatsapp">
          <MessageCircle size={16} aria-hidden="true" /> واتساب
        </Ext>
        <a href="#summary" className="mobile-sxo-btn mobile-sxo-call">
          <FileText size={16} aria-hidden="true" /> الملخص
        </a>
      </nav>
    </Shell>
  );
}
