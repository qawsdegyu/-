import { ONLINE_EXAMS, WORKSHEETS } from '../../data/siteData';
import { KIND_LABEL, clock, videosFor, watchUrl } from '../../data/videos';
import { OFFICIAL } from '../../data/official';
import { UNITS } from '../lessonIndex';
import { LESSON_PAGES, type LessonPage } from '../lessons';
import { Ext } from '../kit';
import { KEY_POINTS } from '../summaries';
import { toolsFor } from '../toolIndex';
import { Faq, GUIDE_CRUMB, Shell, VideoEmbed } from './Shell';
import type { PageCtx } from './types';

export function LessonView({ ctx, lesson }: { ctx: PageCtx; lesson: LessonPage }) {
  const { root } = ctx;
  const i = LESSON_PAGES.indexOf(lesson);
  const prev = LESSON_PAGES[i - 1];
  const next = LESSON_PAGES[i + 1];
  const unit = UNITS.find((u) => u.no === lesson.unit)!;
  const [main, ...others] = videosFor(lesson.key);
  const exam = ONLINE_EXAMS.find((e) => e.lessonKey === lesson.key);
  const sheets = WORKSHEETS.filter((w) => w.lessonKeys.includes(lesson.key));
  const tools = toolsFor(lesson.key);

  return (
    <Shell
      ctx={ctx}
      parents={[GUIDE_CRUMB]}
      crumb={lesson.name}
      h1={lesson.h1}
      answer={lesson.answer}
      byline={
        <>
          الثقافة المالية، الصف الثاني عشر، الفصل الأول، {unit.ordinal}، {lesson.ordinal}.{' '}
          {ctx.reviewedLabel && `راجعه الأستاذ مختار ياسين في ${ctx.reviewedLabel}. `}
        </>
      }
    >
      {main && (
        <section>
          <h2>شاهد {main.title}</h2>
          <VideoEmbed id={main.id} title={`${main.title} مع الأستاذ مختار ياسين`} />
          {others.length > 0 && (
            <ul>
              {others.map((v) => (
                <li key={v.id}>
                  {KIND_LABEL[v.kind]}: <Ext href={watchUrl(v.id)}>{v.title}</Ext>
                  {v.duration && ` (${clock(v.duration)})`}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {lesson.body}

      <section>
        <h2>أخطاء شائعة في درس {lesson.name}</h2>
        <ul>
          {lesson.mistakes.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>ملخص مصور للدرس</h2>
        <figure className="doc-figure">
          <img
            src={`${root}images/lessons/${lesson.slug}.webp`}
            alt={`ملخص درس ${lesson.name}: ${KEY_POINTS[lesson.key][0]}`}
            width={1080}
            height={1350}
            loading="lazy"
            decoding="async"
          />
        </figure>
      </section>

      <section>
        <h2>اختبر نفسك</h2>
        {lesson.quiz.map((item, n) => (
          <details key={item.q} className="doc-quiz">
            <summary>
              {n + 1}. {item.q}
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
        <div className="doc-actions">
          <a href={`${root}questions/unit-${lesson.unit}/#${lesson.slug}`} className="btn btn-obsidian">
            أسئلة اختيار من متعدد على الدرس
          </a>
          {tools.map((t) => (
            <a key={t.path} href={root + t.path} className="btn btn-ivory">
              {t.name}
            </a>
          ))}
          {exam && (
            <Ext href={exam.url} className="btn btn-gold">
              امتحان الدرس على جو أكاديمي
            </Ext>
          )}
        </div>
      </section>

      {sheets.length > 0 && (
        <section>
          <h2>أوراق عمل على هذا الدرس (PDF)</h2>
          <ul>
            {sheets.map((w) => (
              <li key={w.id}>
                <Ext href={w.url}>{w.title}</Ext>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Faq items={lesson.faq} />

      <section>
        <h2>المراجع</h2>
        <ul>
          <li>
            <Ext href={OFFICIAL.semester1}>كتاب الطالب: الثقافة المالية، الصف الثاني عشر، الفصل الأول (PDF)</Ext>،
            المركز الوطني لتطوير المناهج، الطبعة الثانية 2026.
          </li>
          {lesson.sources?.map((s) => (
            <li key={s.url}>
              <Ext href={s.url}>{s.label}</Ext>، الموقع الرسمي.
            </li>
          ))}
        </ul>
        <p>الأمثلة والأسئلة في هذه الصفحة من إعداد الموقع، وليست منقولة من الكتاب.</p>
      </section>

      <nav className="doc-pager" aria-label="التنقل بين الدروس">
        {prev ? <a href={`${root}lessons/${prev.slug}/`}>السابق: {prev.name}</a> : <span />}
        {next ? (
          <a href={`${root}lessons/${next.slug}/`}>التالي: {next.name}</a>
        ) : (
          <a href={`${root}questions/`}>أنهيت الفصل؟ جرّب الامتحان التجريبي</a>
        )}
      </nav>
    </Shell>
  );
}
