import { LESSON_INDEX, SEMESTER_NAME, UNITS, unitsOf, type Semester } from '../seo/lessonIndex';
import { LETTERS, QUESTIONS, type Question } from '../seo/questions';
import { challengeQuery, readChallenge, type Challenge } from './challenge';
import { button, el, mount, shuffle } from './dom';

const lessonOf = (key: string) => LESSON_INDEX.find((l) => l.key === key)!;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** يوزع الأسئلة على الدروس بالتساوي قدر الإمكان حتى لا يطغى درس على غيره */
function draw(units: number[], count: number): Question[] {
  const byLesson = LESSON_INDEX.filter((l) => units.includes(l.unit)).map((l) =>
    shuffle(QUESTIONS.filter((q) => q.lesson === l.key))
  );
  const out: Question[] = [];
  for (let round = 0; out.length < count && byLesson.some((list) => list[round]); round++)
    for (const list of shuffle(byLesson)) if (list[round] && out.length < count) out.push(list[round]);
  return shuffle(out);
}

mount('exam-app', (root) => {
  const base = root.dataset.root ?? '../';

  // الفصل الثاني يُدرّس من شباط، فيكون هو المختار أولاً حتى نهاية آب
  const month = new Date().getMonth();
  const current: Semester = month >= 1 && month <= 7 ? 2 : 1;

  const setup = () => {
    const units = UNITS.map((u) => ({
      no: u.no,
      box: el('input', { type: 'checkbox', id: `ex-u${u.no}`, checked: u.semester === current }),
      label: `${u.ordinal}: ${u.name}`,
    }));
    const count = el(
      'select',
      { id: 'ex-count' },
      ...[10, 20, 30].map((n) => el('option', { value: n, selected: n === 20 }, `${n} سؤالاً`.replace('10 سؤالاً', '10 أسئلة')))
    );
    const error = el('p', { class: 'tool-notes', role: 'alert' });
    root.replaceChildren(
      el(
        'form',
        {
          class: 'tool-form',
          onsubmit: (e: Event) => {
            e.preventDefault();
            const chosen = units.filter((u) => u.box.checked).map((u) => u.no as number);
            if (!chosen.length) {
              error.textContent = 'اختر وحدة واحدة على الأقل.';
              return;
            }
            run(draw(chosen, Number(count.value)));
          },
        },
        ...([1, 2] as Semester[]).map((s) =>
          el(
            'fieldset',
            {},
            el('legend', {}, `وحدات ${SEMESTER_NAME[s]}`),
            ...units
              .filter((u) => unitsOf(s).some((x) => x.no === u.no))
              .map((u) => el('label', { class: 'tool-check', for: `ex-u${u.no}` }, u.box, ` ${u.label}`))
          )
        ),
        el('div', { class: 'tool-field' }, el('label', { for: 'ex-count' }, 'عدد الأسئلة'), count),
        error,
        el('div', { class: 'doc-actions' }, el('button', { type: 'submit', class: 'btn btn-gold' }, 'ابدأ الامتحان'))
      )
    );
  };

  /** فتح الطالب رابط تحدٍّ من صديقه */
  const invite = ({ questions, score }: Challenge) =>
    root.replaceChildren(
      el('p', { class: 'tool-question' }, `صديقك يتحداك: أجاب إجابة صحيحة عن ${score} من ${questions.length}.`),
      el('p', {}, 'حل الأسئلة نفسها، وتظهر لك النتيجتان في النهاية.'),
      el(
        'div',
        { class: 'doc-actions' },
        button('ابدأ التحدي', () => run(questions, score)),
        button('امتحان آخر', setup, 'btn-ivory')
      )
    );

  /** friend نتيجة الصديق إذا بدأ الامتحان من رابط تحدٍّ */
  const run = (questions: Question[], friend?: number) => {
    const chosen: (number | undefined)[] = questions.map(() => undefined);
    const start = Date.now();
    const elapsed = () => Math.round((Date.now() - start) / 1000);
    const time = el('span', { class: 'exam-time' }, '0:00');
    const timer = setInterval(() => (time.textContent = clock(elapsed())), 1000);

    const finish = () => {
      clearInterval(timer);
      result(questions, chosen, elapsed(), friend);
    };

    const show = (i: number) => {
      const q = questions[i];
      const last = i === questions.length - 1;
      const next = button(last ? 'أنهِ الامتحان' : 'التالي', () => (last ? finish() : show(i + 1)));
      const heading = el('p', { class: 'tool-question', id: 'ex-q', tabindex: -1 }, q.q);
      root.replaceChildren(
        el('div', { class: 'exam-head' }, el('span', {}, `السؤال ${i + 1} من ${questions.length}`), time),
        el('progress', { max: questions.length, value: i + 1, 'aria-label': 'التقدم في الامتحان' }),
        heading,
        el(
          'div',
          { class: 'exam-options', role: 'radiogroup', 'aria-labelledby': 'ex-q' },
          ...q.options.map((o, k) =>
            el(
              'label',
              { class: 'tool-check' },
              el('input', {
                type: 'radio',
                name: 'ex-answer',
                checked: chosen[i] === k,
                onchange: () => {
                  chosen[i] = k;
                },
              }),
              ` ${LETTERS[k]}) ${o}`
            )
          )
        ),
        el('div', { class: 'doc-actions' }, next, i > 0 && button('السابق', () => show(i - 1), 'btn-ivory'))
      );
      heading.focus({ preventScroll: true });
    };
    show(0);
  };

  const result = (questions: Question[], chosen: (number | undefined)[], seconds: number, friend?: number) => {
    const right = questions.filter((q, i) => chosen[i] === q.answer).length;
    const percent = Math.round((right / questions.length) * 100);
    const keys = [...new Set(questions.map((q) => q.lesson))];
    const rows = LESSON_INDEX.filter((l) => keys.includes(l.key)).map((l) => {
      const list = questions.map((q, i) => ({ q, ok: chosen[i] === q.answer })).filter((x) => x.q.lesson === l.key);
      return { lesson: l, total: list.length, ok: list.filter((x) => x.ok).length };
    });
    const weak = rows.filter((r) => r.ok < r.total);
    const title = el('h3', { tabindex: -1 }, `نتيجتك ${right} من ${questions.length} (${percent}%)`);
    const versus = (score: number) =>
      right > score
        ? `نتيجة صديقك ${score}. تفوّقت عليه.`
        : right === score
          ? `نتيجة صديقك ${score} أيضاً. تعادلتما.`
          : `نتيجة صديقك ${score}، وهي أعلى من نتيجتك. راجع دروسك وأعد المحاولة.`;
    const link = `${location.origin}${location.pathname}${challengeQuery({ questions, score: right })}#exam`;
    const message = `نتيجتي ${right} من ${questions.length} في امتحان الثقافة المالية. هل تغلبني في الأسئلة نفسها؟\n${link}`;

    root.replaceChildren(
      title,
      ...(friend === undefined ? [] : [el('p', { class: 'tool-score' }, versus(friend))]),
      el('p', {}, `الوقت: ${clock(seconds)}.`),
      el(
        'div',
        { class: 'doc-actions' },
        el(
          'a',
          { class: 'btn btn-emerald', href: `https://wa.me/?text=${encodeURIComponent(message)}`, target: '_blank', rel: 'noopener noreferrer' },
          'تحدَّ صديقك بالأسئلة نفسها'
        )
      ),
      weak.length
        ? el(
            'div',
            {},
            el('p', {}, el('strong', {}, 'راجع هذه الدروس:')),
            el(
              'ul',
              {},
              ...weak.map((r) =>
                el('li', {}, el('a', { href: `${base}lessons/${r.lesson.slug}/` }, r.lesson.name), `: ${r.ok} من ${r.total}`)
              )
            )
          )
        : el('p', {}, 'أجبت عن كل الأسئلة إجابة صحيحة. جرّب عدداً أكبر من الأسئلة.'),
      ...(right < questions.length ? [el('h3', {}, 'الأسئلة التي أخطأت فيها')] : []),
      ...questions
        .map((q, i) => ({ q, mine: chosen[i] }))
        .filter((x) => x.mine !== x.q.answer)
        .map(({ q, mine }) =>
          el(
            'details',
            { class: 'doc-quiz' },
            el('summary', {}, q.q),
            el(
              'div',
              { class: 'exam-review' },
              el('p', {}, `إجابتك: ${mine === undefined ? 'لم تُجب' : q.options[mine]}.`),
              el('p', {}, el('strong', {}, `الصحيح: ${q.options[q.answer]}.`), ` ${q.why}`),
              el('p', {}, 'الشرح: ', el('a', { href: `${base}lessons/${lessonOf(q.lesson).slug}/` }, lessonOf(q.lesson).name))
            )
          )
        ),
      el('div', { class: 'doc-actions' }, button('امتحان جديد', setup))
    );
    title.focus();
  };

  const challenge = readChallenge(location.search);
  if (challenge) invite(challenge);
  else setup();
});
