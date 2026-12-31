import { JO_ACADEMY_COURSES, TEACHER_INFO, coursePrice } from '../../data/siteData';
import { CHANNEL_URL } from '../../data/videos';
import { GLOSSARY } from '../glossary';
import { Ext, Table } from '../kit';
import type { QA } from '../lessons';
import { QUESTIONS } from '../questions';
import { asset } from './Shell';
import type { PageCtx } from './types';

export const EN = {
  title: 'Mukhtar Yassin | Tawjihi Financial Literacy Teacher, Jordan',
  description:
    'Mukhtar Yassin teaches Financial Literacy and Accounting to Jordanian Tawjihi students on Jo Academy and in private schools. Free lessons, questions and tools.',
  h1: 'Mukhtar Yassin, Financial Literacy and Accounting Teacher in Jordan',
  answer: `Mukhtar Yassin (مختار ياسين) teaches Financial Literacy and Accounting to Jordanian Tawjihi (Grade 12) students and serves as the Financial Literacy Curriculum Reviewer at Jordan's National Center for Curriculum Development (NCCD). With ${TEACHER_INFO.experienceYears} years of experience on Jo Academy and in three private schools, he offers free written explanations of all 28 lessons and 224 solved questions on this site.`,
  faq: [
    {
      q: 'Who takes Financial Literacy in Tawjihi?',
      a: 'Grade 12 students in the Business field and in the Languages and Law field.',
    },
    {
      q: 'Are the lessons in English?',
      a: 'No. The lessons, videos and questions are in Arabic, like the official textbook. The glossary gives the English name of every term.',
    },
    {
      q: 'Is there a free course?',
      a: 'Yes. The foundation course for the 2009 generation on Jo Academy costs 0 JOD.',
    },
  ] as QA[],
};

const COURSE_EN: Record<string, [name: string, format: string]> = {
  'c-foundation-2009': ['Foundation course, semester 1 (2009 generation)', 'Recorded'],
  'c-interactive-1-2009': ['Financial Literacy, semester 1 (2009)', 'Interactive'],
  'c-recorded-1-2009': ['Financial Literacy, semester 1 (2009)', 'Recorded'],
  'c-interactive-2-2009': ['Financial Literacy, semester 2 (2009)', 'Interactive'],
  'c-recorded-2-2009': ['Financial Literacy, semester 2 (2009)', 'Recorded'],
};

export function EnglishView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  return (
    <>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <header className="navbar">
        <div className="container navbar-inner doc-nav-inner">
          <a href={root + ctx.path} className="brand">
            <span>
              <span className="brand-name">Mukhtar Yassin</span>
              <span className="brand-tag">Financial Literacy and Accounting</span>
            </span>
          </a>
          <nav className="doc-nav" aria-label="Main">
            <a href={root} className="nav-link" lang="ar" hrefLang="ar">
              العربية
            </a>
            <a href={TEACHER_INFO.joAcademyProfile} className="nav-link" target="_blank" rel="noopener noreferrer">
              Jo Academy
            </a>
          </nav>
        </div>
      </header>
      <main id="content" className="doc">
        <div className="container doc-container">
          <article>
            <h1>{EN.h1}</h1>
            <p className="doc-answer">{EN.answer}</p>
            <p className="doc-byline">
              Last updated: <time dateTime={ctx.updated}>{ctx.updated}</time>
            </p>

            <h2>About the teacher</h2>
            <div className="doc-teacher en-about">
              <img
                src={asset(root, TEACHER_INFO.portraitJoAcademy)}
                alt="Mukhtar Yassin"
                width={96}
                height={96}
              />
              <ul>
                <li>Subjects: Financial Literacy (الثقافة المالية) and Accounting (المحاسبة).</li>
                <li>
                  Curriculum Authority: Financial Literacy Curriculum Reviewer at Jordan&apos;s National Center for Curriculum Development (NCCD).
                </li>
                <li>Schools: Sky National Schools, Alfa International Schools and Chouf International Schools.</li>
                <li>Online: courses and computer-based exams on Jo Academy, and free lessons on YouTube.</li>
                <li>
                  Results, according to his résumé: more than 100 students among the top Tawjihi ranks in Jordan and more
                  than 2,000 full marks in the subject.{' '}
                  <a href={`${root}about/#methodology`}>Sources and verification methodology (Arabic)</a>.
                </li>
                <li>His name is also spelled Mukhtar Yassen or Mukhtar Yaseen.</li>
              </ul>
            </div>

            <h2>What is Tawjihi Financial Literacy?</h2>
            <p>
              Tawjihi is the General Secondary Certificate exam in Jordan. Financial Literacy is a Grade 12 subject with two
              textbooks from the National Center for Curriculum Development. The first semester covers the accounting cycle,
              financial statements and ratio analysis, and the financial sector: markets, assets and the Central Bank of
              Jordan. The second semester covers international financial institutions, financial sustainability, generative AI
              in finance, and economic policy.
            </p>

            <h2>Courses on Jo Academy</h2>
            <Table
              caption="Mukhtar Yassin's courses for the 2009 generation"
              head={['Course', 'Format', 'Price']}
              rows={JO_ACADEMY_COURSES.filter((c) => COURSE_EN[c.id]).map((c) => [
                <Ext href={c.url}>{COURSE_EN[c.id][0]}</Ext>,
                COURSE_EN[c.id][1],
                coursePrice(c.id) ? `${coursePrice(c.id)} JOD` : 'Free',
              ])}
            />
            <p>Prices can change. The price shown on Jo Academy is the correct one.</p>

            <h2>Free study material (in Arabic)</h2>
            <ul>
              <li>
                <a href={`${root}financial-literacy/`}>Guide to the subject and all 28 lessons</a>
              </li>
              <li>
                <a href={`${root}questions/`}>Question bank</a>: {QUESTIONS.length} multiple-choice questions and a mock exam
              </li>
              <li>
                <a href={`${root}glossary/`}>Arabic–English glossary</a>: {GLOSSARY.length} finance and accounting terms
              </li>
              <li>
                <a href={`${root}tools/journal-entry/`}>Journal entry trainer</a>,{' '}
                <a href={`${root}tools/ratios/`}>ratio calculator</a> and{' '}
                <a href={`${root}tools/financial-statements/`}>financial statements calculator</a>
              </li>
              <li>
                <a href={`${root}videos/`}>Video lessons</a>
              </li>
            </ul>

            <h2>Contact</h2>
            <ul>
              <li>
                WhatsApp: <Ext href={TEACHER_INFO.whatsappDirect}>message the teacher</Ext>
              </li>
              <li>
                YouTube: <Ext href={CHANNEL_URL}>@mukhtaryassen87</Ext>
              </li>
              <li>
                Jo Academy: <Ext href={TEACHER_INFO.joAcademyProfile}>teacher profile</Ext>
              </li>
            </ul>

            <section>
              <h2>Common questions</h2>
              {EN.faq.map((f) => (
                <div key={f.q} className="doc-qa">
                  <h3>{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </section>
          </article>
        </div>
      </main>
      <footer className="footer doc-footer">
        <div className="container">
          <div className="footer-bottom">
            <span>© {ctx.updated.slice(0, 4)} Mukhtar Yassin</span>
            <a href={root} lang="ar" hrefLang="ar">
              الموقع بالعربية
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
