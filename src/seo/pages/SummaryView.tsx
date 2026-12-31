import { GLOSSARY } from '../glossary';
import { Table } from '../kit';
import { SEMESTER_NAME, lessonsOf, unitOf, type UnitNo } from '../lessonIndex';
import { LESSON_PAGES } from '../lessons';
import { KEY_POINTS, SUMMARY_META } from '../summaries';
import { TOOLS } from '../toolIndex';
import { GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

export function SummaryView({ ctx, unit }: { ctx: PageCtx; unit: UnitNo }) {
  const { root } = ctx;
  const u = unitOf(unit);
  const unitTools = TOOLS.filter((t) => lessonsOf(unit).some((l) => t.lessons.includes(l.key)));
  return (
    <Shell
      ctx={ctx}
      parents={[GUIDE_CRUMB]}
      crumb={`ملخص ${u.ordinal}`}
      h1={`ملخص ${u.ordinal}: ${u.name}`}
      answer={SUMMARY_META[unit].answer}
      byline={`الثقافة المالية، الصف الثاني عشر، ${SEMESTER_NAME[u.semester]}.`}
    >
      <div
        className="doc-actions no-print"
        dangerouslySetInnerHTML={{
          __html:
            '<button type="button" class="btn btn-gold" onclick="window.print()">اطبع الملخص أو احفظه PDF</button>' +
            `<a class="btn btn-ivory" href="${root}questions/unit-${unit}/">أسئلة ${u.ordinal}</a>`,
        }}
      />
      {lessonsOf(unit).map((l) => {
        const lesson = LESSON_PAGES.find((x) => x.slug === l.slug)!;
        const terms = GLOSSARY.filter((g) => g.lesson === l.key);
        return (
          <section key={l.slug} className="summary-lesson">
            <h2>
              {l.ordinal}: {l.name}
            </h2>
            <ul>
              {KEY_POINTS[l.key].map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <Table caption={`مصطلحات درس ${l.name}`} head={['المصطلح', 'المعنى']} rows={terms.map((g) => [g.ar, g.def])} />
            <p className="summary-trap">
              <strong>انتبه:</strong> {lesson.mistakes[0]}
            </p>
            <p className="no-print">
              الشرح الكامل بالأمثلة: <a href={`${root}lessons/${l.slug}/`}>{l.name}</a>
            </p>
          </section>
        );
      })}
      <p className="no-print">
        ملخصات كل الوحدات مع الكتاب وأوراق العمل: <a href={`${root}resources/`}>دوسية الثقافة المالية</a>، أو شاهد{' '}
        <a href={`${root}videos/`}>فيديوهات الشرح المجانية</a>
        {unitTools.length > 0 && (
          <>
            {' '}
            وتدرّب عبر{' '}
            {unitTools.map((t, i) => (
              <span key={t.path}>
                {i > 0 && ' و'}
                <a href={root + t.path}>{t.name}</a>
              </span>
            ))}
          </>
        )}
        .
      </p>
    </Shell>
  );
}
