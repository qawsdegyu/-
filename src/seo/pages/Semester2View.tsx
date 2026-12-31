import { JO_ACADEMY_COURSES } from '../../data/siteData';
import { OFFICIAL } from '../../data/official';
import { Ext, Table } from '../kit';
import { lessonsOf, unitsOf } from '../lessonIndex';
import type { QA } from '../lessons';
import { Faq, GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

const units = unitsOf(2);
const COUNT = units.reduce((n, u) => n + lessonsOf(u.no).length, 0);

export const S2 = {
  title: 'الثقافة المالية الفصل الثاني توجيهي 2009: شرح كل الدروس',
  description:
    'شرح دروس الثقافة المالية للصف الثاني عشر الفصل الثاني: المؤسسات الدولية، الاستدامة، الذكاء الاصطناعي، والسياسات الاقتصادية، مع ملخص وأسئلة لكل وحدة.',
  h1: 'الثقافة المالية الفصل الثاني: الوحدات وشرح الدروس',
  answer: `كتاب الفصل الثاني أربع وحدات فيها ${COUNT} درساً: المؤسسات المالية الدولية، والاستدامة المالية، والذكاء الاصطناعي التوليدي في عالم المال والأعمال، والسياسات الاقتصادية. الوحدات مرقمة من الرابعة إلى السابعة لأنها تكمل وحدات الفصل الأول، ولكل درس هنا صفحة شرح مجانية.`,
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
  const lesson = (slug: string, name: string) => <a href={`${root}lessons/${slug}/`}>{name}</a>;
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="الفصل الثاني" h1={S2.h1} answer={S2.answer}>
      {units.map((u) => (
        <section key={u.no}>
          <h2>
            {u.ordinal}: {u.name}
          </h2>
          <ol className="doc-lessons">
            {lessonsOf(u.no).map((l) => (
              <li key={l.slug}>
                {lesson(l.slug, l.name)}
                <span>{l.teaser}</span>
              </li>
            ))}
          </ol>
          <div className="doc-actions">
            <a href={`${root}summaries/unit-${u.no}/`} className="btn btn-ivory">
              ملخص {u.ordinal}
            </a>
            <a href={`${root}questions/unit-${u.no}/`} className="btn btn-ivory">
              أسئلة {u.ordinal}
            </a>
            {u.no === 4 && (
              <a href={`${root}book-answers/unit-4/`} className="btn btn-ivory">
                حل أسئلة الكتاب
              </a>
            )}
          </div>
        </section>
      ))}

      <h2>كيف تفرق بين المفاهيم المتشابهة في الفصل الثاني؟</h2>
      <Table
        caption="خمسة أزواج متشابهة والكلمة التي تفرق بينها"
        head={['المفهومان', 'الفرق', 'الشرح']}
        rows={[
          ['صندوق النقد الدولي والبنك الدولي', 'الأول للاستقرار النقدي والمالي، والثاني لمشروعات التنمية', lesson('world-bank', 'البنك الدولي')],
          ['التحدي الداخلي والخارجي', 'الداخلي تصلحه المؤسسة بقرار منها', lesson('financial-sustainability-challenges', 'التحديات والحلول')],
          ['الهجمات الاستخراجية والتحليل الاستنتاجي', 'الأولى تأخذ البيانات نفسها، والثاني يستنتج معلومات عنها', lesson('ai-data-privacy', 'خصوصية البيانات')],
          ['السياسة المالية والسياسة النقدية', 'الأولى تنفذها الحكومة، والثانية ينفذها البنك المركزي', lesson('monetary-policy-effects', 'السياسة النقدية')],
          ['نظام الحصص والتعرفة الجمركية', 'الحصص تحدد الكمية، والتعرفة ترفع السعر', lesson('trade-and-industrial-policy', 'السياسة التجارية')],
        ]}
      />

      <h2>ما الذي تراجعه من الفصل الأول؟</h2>
      <p>
        درس السياسة النقدية في الوحدة السابعة مبني على درس{' '}
        {lesson('central-bank-monetary-policy', 'البنك المركزي والسياسة النقدية')}، ودرس الاقتصاد الأخضر يحتاج إلى معنى
        السندات من درس {lesson('financial-assets', 'الأصول المالية')}. راجعهما قبل بداية الفصل.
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
