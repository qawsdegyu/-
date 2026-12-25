import { JO_ACADEMY_COURSES } from '../../data/siteData';
import { OFFICIAL } from '../../data/official';
import { Ext } from '../kit';
import type { QA } from '../lessons';
import { S2_COUNT, SEMESTER2 } from '../semester2';
import { Faq, GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

export const S2 = {
  title: 'الثقافة المالية الفصل الثاني توجيهي 2009: الوحدات والدروس',
  description:
    'وحدات كتاب الثقافة المالية للصف الثاني عشر الفصل الثاني ودروسه الأربعة عشر: المؤسسات الدولية، الاستدامة، الذكاء الاصطناعي، والسياسات الاقتصادية مع فكرة كل درس.',
  h1: 'الثقافة المالية الفصل الثاني: الوحدات والدروس',
  answer: `كتاب الفصل الثاني أربع وحدات فيها ${S2_COUNT} درساً: المؤسسات المالية الدولية، والاستدامة المالية، والذكاء الاصطناعي التوليدي في عالم المال والأعمال، والسياسات الاقتصادية. الوحدات مرقمة من الرابعة إلى السابعة لأنها تكمل وحدات الفصل الأول.`,
  faq: [
    {
      q: 'هل في الفصل الثاني مسائل محاسبية؟',
      a: 'لا، المحاسبة والنسب المالية في الفصل الأول. الفصل الثاني نظري في معظمه، ويعتمد على المفاهيم والمقارنات والأمثلة.',
    },
    {
      q: 'لماذا أجد وحدات الفصل الثاني مرقمة من السادسة في بعض الشروحات؟',
      a: 'لأن كتاب الفصل الأول القديم كان خمس وحدات، فبدأ الفصل الثاني بالسادسة. في الطبعة الجديدة صار الفصل الأول ثلاث وحدات، فأصبح الفصل الثاني يبدأ بالوحدة الرابعة.',
    },
  ] as QA[],
};

export function Semester2View({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const courses = JO_ACADEMY_COURSES.filter((c) => /-2-2009$/.test(c.id));
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="الفصل الثاني" h1={S2.h1} answer={S2.answer}>
      {SEMESTER2.map((u) => (
        <section key={u.no}>
          <h2>
            {u.ordinal}: {u.name}
          </h2>
          <ol className="doc-steps">
            {u.lessons.map((l) => (
              <li key={l.name}>
                <h3>{l.name}</h3>
                <p>{l.idea}</p>
                <ul>
                  {l.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <h2>ما الذي تراجعه من الفصل الأول؟</h2>
      <p>
        درس السياسة النقدية في الوحدة السابعة مبني على درس{' '}
        <a href={`${root}lessons/central-bank-monetary-policy/`}>البنك المركزي والسياسة النقدية</a>، ودرس المؤسسات
        الدولية أسهل لمن يفهم <a href={`${root}lessons/financial-markets/`}>الأسواق المالية</a>. راجعهما قبل بداية
        الفصل.
      </p>

      <h2>الكتاب والدورات</h2>
      <ul>
        <li>
          <Ext href={OFFICIAL.semester2}>كتاب الطالب للفصل الثاني من المركز الوطني لتطوير المناهج (PDF)</Ext>
        </li>
        {courses.map((c) => (
          <li key={c.id}>
            <Ext href={c.url}>{c.title}</Ext> على جو أكاديمي، {c.price}
          </li>
        ))}
      </ul>

      <Faq items={S2.faq} />
    </Shell>
  );
}
