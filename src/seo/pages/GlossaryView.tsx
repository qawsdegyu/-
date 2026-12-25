import { GLOSSARY } from '../glossary';
import { LESSON_INDEX, UNITS, lessonsOf } from '../lessonIndex';
import { GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

export const GLOSSARY_META = {
  title: 'مصطلحات الثقافة المالية بالعربية والإنجليزية | توجيهي 2009',
  description: `قاموس الثقافة المالية للصف الثاني عشر: ${GLOSSARY.length} مصطلحاً مالياً ومحاسبياً بالعربية والإنجليزية مع تعريف مبسط لكل مصطلح ورابط الدرس الذي يشرحه.`,
  h1: 'قاموس مصطلحات الثقافة المالية (عربي – إنجليزي)',
  answer: `يضم القاموس ${GLOSSARY.length} مصطلحاً من دروس الفصلين الأول والثاني، مرتبة بحسب الوحدة والدرس. لكل مصطلح مقابله الإنجليزي كما في كتاب الطالب، وتعريف قصير بلغة بسيطة، ورابط الدرس الذي يشرحه بالأمثلة.`,
};

export function GlossaryView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const orphan = GLOSSARY.find((g) => !LESSON_INDEX.some((l) => l.key === g.lesson));
  if (orphan) throw new Error(`مصطلح بلا درس: ${orphan.ar}`);
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="قاموس المصطلحات" h1={GLOSSARY_META.h1} answer={GLOSSARY_META.answer}>
      {UNITS.map((u) => (
        <section key={u.no}>
          <h2>
            مصطلحات {u.ordinal}: {u.name}
          </h2>
          {lessonsOf(u.no).map((l) => (
            <div key={l.slug} className="glossary-lesson">
              <h3>
                <a href={`${root}lessons/${l.slug}/`}>{l.name}</a>
              </h3>
              <dl className="glossary">
                {GLOSSARY.filter((g) => g.lesson === l.key).map((g) => (
                  <div key={g.ar} id={g.en.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}>
                    <dt>
                      {g.ar} <bdi lang="en">{g.en}</bdi>
                    </dt>
                    <dd>{g.def}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </section>
      ))}
    </Shell>
  );
}
