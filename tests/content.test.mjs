// محتوى الموقع والحاسبات: أي خطأ هنا يصل إلى الطالب، لذلك يمنع النشر
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toMarkdown } from '../scripts/markdown.mjs';
import {
  ADALA_ROWS,
  AMAL_ROWS,
  MCQ,
  NAJAH,
  NOOR,
  PETRA_RATIOS,
  SMART,
  UFUQ,
  UNION,
  UNIT2_CLOSING_TXNS,
  UNIT2_MCQ,
  UNIT2_TRUE_FALSE,
  UNIT3_MCQ,
  UNIT4_MCQ,
  UNIT4_TRUE_FALSE,
} from '../src/seo/bookAnswers.ts';
import { GLOSSARY } from '../src/seo/glossary.ts';
import { LESSON_INDEX } from '../src/seo/lessonIndex.ts';
import { LETTERS, QUESTIONS, questionsOf } from '../src/seo/questions.ts';
import { KEY_POINTS } from '../src/seo/summaries.ts';
import { MAX_LINKS, TERM_SLUGS, linkTerms } from '../src/seo/termLinks.ts';
import { challengeQuery, readChallenge } from '../src/tools/challenge.ts';
import { DRILLS, DRILL_ACCOUNTS } from '../src/tools/journalData.ts';
import { parseNumber } from '../src/tools/number.ts';
import { computeRatios, conflicts } from '../src/tools/ratiosCore.ts';
import { build, guessKind } from '../src/tools/statementsCore.ts';
import { readJson } from '../automation/lib.mjs';

test('حلول الكتاب: كل قيد متوازن، وكل إجابة تبدأ بحرفها', () => {
  const sum = (lines) => lines.reduce((s, l) => s + l.amount, 0);
  for (const t of [UNION, SMART, NAJAH, NOOR, UNIT2_CLOSING_TXNS].flat()) {
    assert.equal(sum(t.debit), sum(t.credit), `${t.date} ${t.text}`);
  }
  for (const x of [...Object.values(MCQ), ...Object.values(UNIT2_MCQ), ...Object.values(UNIT3_MCQ), ...Object.values(UNIT4_MCQ)].flat()) {
    assert.match(x.a, /^(أ|ب|جـ|د)\) /, x.q);
  }
  const letters = (group) => Object.values(group).map((list) => list.map((x) => x.a.replace('ـ', '')[0]).join(''));
  assert.deepEqual(letters(MCQ), ['بدبجأ', 'بدجأ', 'أبأدب', 'أجب', 'جببب', 'ددبب', 'أدججأبجد']);
  assert.deepEqual(letters(UNIT2_MCQ), ['دأبأ', 'ببجأ', 'دب', 'دجب', 'دبأجبجببدجأب']);
  assert.deepEqual(letters(UNIT3_MCQ), ['جبب', 'بجد', 'أجب', 'أجج', 'بججججببج']);
  assert.deepEqual(letters(UNIT4_MCQ), ['بأ', 'ددج', 'دأدأب']);
  assert.equal(UNIT4_TRUE_FALSE.length, 6);
  assert.equal(UNIT2_TRUE_FALSE.length, 8);

  const adala = build(ADALA_ROWS);
  assert.equal(adala.balanced, true);
  assert.equal(adala.netIncome, 40000);
  assert.equal(adala.equity, 165000);
  assert.equal(adala.totalAssets, 295000);
  assert.equal(adala.totalLiabilities + adala.equity, 295000);

  const amal = build(AMAL_ROWS);
  assert.equal(amal.balanced, true);
  assert.equal(amal.netIncome, 130000);
  assert.equal(amal.equity, 330000);
  assert.equal(amal.totalAssets, 480000);
  assert.equal(amal.totalLiabilities + amal.equity, 480000);

  const ufuqNi = sum(UFUQ.revenues) - sum(UFUQ.expenses);
  assert.equal(ufuqNi, 160000);
  assert.equal(UFUQ.assets, UFUQ.capital + UFUQ.retainedEarnings + ufuqNi);

  assert.deepEqual(conflicts(PETRA_RATIOS), []);
  const petra = Object.fromEntries(computeRatios(PETRA_RATIOS).map((r) => [r.def.id, Math.round(r.value * 100) / 100]));
  assert.equal(petra.current, 9.54);
  assert.equal(petra.npm, 15.79);
  assert.equal(petra.roa, 28.14);
  assert.equal(petra.roe, 39.89);
});

test('بنك الأسئلة: 8 أسئلة لكل درس، وأربعة خيارات مختلفة، وإجابة صحيحة', () => {
  for (const l of LESSON_INDEX) assert.equal(questionsOf(l.key).length, 8, l.name);
  assert.equal(new Set(QUESTIONS.map((x) => x.q)).size, QUESTIONS.length, 'سؤال مكرر');
  for (const x of QUESTIONS) {
    assert.equal(new Set(x.options).size, LETTERS.length, x.q);
    assert.ok(x.options[x.answer] && x.why, x.q);
  }
});

test('سؤال اليوم: أيام مرتبة بلا تكرار، وكل سؤال موجود في البنك', async () => {
  const { days } = await readJson('data/daily.json');
  const ids = new Set(QUESTIONS.map((x) => x.id));
  assert.ok(days.length);
  days.forEach((d, i) => {
    assert.match(d.date, /^\d{4}-\d\d-\d\d$/);
    assert.ok(ids.has(d.id), d.id);
    assert.ok(i === 0 || d.date > days[i - 1].date, d.date);
  });
});

test('روابط المصطلحات: لكل درس مصطلح، ولا رابط داخل عنوان أو رابط آخر أو إلى الصفحة نفسها', () => {
  assert.deepEqual([...TERM_SLUGS].sort(), LESSON_INDEX.map((l) => l.slug).sort());
  const wrap = (inner) => `<main><section>${inner}</section></main>`;
  const run = (inner, path = 'lessons/ledger/') => linkTerms(wrap(inner), '../../', path);
  const once = '<h2>ميزان المراجعة</h2><p>دفتر الأستاذ <b>وميزان المراجعة</b> ثم ميزان المراجعة.</p>';
  assert.equal(run(once), wrap('<h2>ميزان المراجعة</h2><p>دفتر الأستاذ <b><a href="../../lessons/trial-balance/">وميزان المراجعة</a></b> ثم ميزان المراجعة.</p>'));
  assert.equal(run('<p><a href="x">ميزان المراجعة</a></p>'), wrap('<p><a href="x">ميزان المراجعة</a></p>'));
  assert.match(run('<p>السياسة المالية التوسعية</p>'), /fiscal-policy-effects/);
  assert.equal(run('<p>ميزان المراجعة</p>', 'questions/unit-1/'), wrap('<p>ميزان المراجعة</p>'));
  const all = LESSON_INDEX.map((l) => `<p>${l.name}</p>`).join('');
  assert.equal(run(all).match(/<a /g).length, MAX_LINKS);
});

test('رابط التحدي: يعيد الأسئلة نفسها بترتيبها، ويهمل الرابط الخاطئ', () => {
  for (let i = 0; i < QUESTIONS.length; i += 30) {
    const questions = QUESTIONS.slice(i, i + 30).reverse();
    assert.deepEqual(readChallenge(challengeQuery({ questions, score: 7 })), { questions, score: 7 });
  }
  const good = challengeQuery({ questions: QUESTIONS.slice(0, 2), score: 1 });
  assert.ok(readChallenge(good));
  for (const bad of ['', '?c=&s=0', '?c=zz&s=0', good.replace('s=1', 's=3'), good.replace('s=1', 's=-1'), good.replace('c=', 'c=0'), '?c=0101&s=1'])
    assert.equal(readChallenge(bad), null, bad);
});

test('الملخصات: نقاط لكل درس', () => {
  for (const l of LESSON_INDEX) assert.ok(KEY_POINTS[l.key]?.length >= 3, l.name);
});

test('الإجابات الصحيحة موزعة على الحروف الأربعة', () => {
  for (let i = 0; i < 4; i++) {
    const share = QUESTIONS.filter((x) => x.answer === i).length / QUESTIONS.length;
    assert.ok(share > 0.12 && share < 0.4, `الحرف ${LETTERS[i]}: ${share}`);
  }
});

test('القاموس: لا تكرار، وكل مصطلح مربوط بدرس موجود', () => {
  const keys = new Set(LESSON_INDEX.map((l) => l.key));
  assert.equal(new Set(GLOSSARY.map((t) => t.ar)).size, GLOSSARY.length);
  for (const t of GLOSSARY) assert.ok(t.en && t.def && keys.has(t.lesson), t.ar);
});

test('مدرّب القيود: حسابان مختلفان ومعروفان لكل عملية', () => {
  for (const d of DRILLS) {
    assert.ok(d.text.includes('{n}') && d.debit !== d.credit, d.text);
    assert.ok(DRILL_ACCOUNTS.includes(d.debit) && DRILL_ACCOUNTS.includes(d.credit), d.text);
    assert.ok(d.range[0] < d.range[1], d.text);
  }
});

test('قراءة الأرقام العربية والسالبة', () => {
  assert.equal(parseNumber('٤٬٥٠٠'), 4500);
  assert.equal(parseNumber('4,500.5'), 4500.5);
  assert.equal(parseNumber('(600)'), -600);
  assert.equal(parseNumber('١٢٫٥'), 12.5);
  assert.equal(parseNumber('abc'), undefined);
  assert.equal(parseNumber(''), undefined);
});

test('النسب المالية', () => {
  const input = { currentAssets: 90000, currentLiabilities: 45000, totalAssets: 240000, totalDebt: 90000, equity: 150000, revenue: 200000, netIncome: 30000 };
  const values = Object.fromEntries(computeRatios(input).map((r) => [r.def.id, r.value]));
  assert.deepEqual(values, { current: 2, npm: 15, roa: 12.5, roe: 20, de: 60, da: 37.5 });
  assert.deepEqual(conflicts(input), []);
  assert.equal(conflicts({ ...input, equity: 100000 }).length, 1);
  assert.equal(computeRatios({ netIncome: 5, revenue: 0 }).find((r) => r.def.id === 'npm').value, undefined);
});

test('القوائم المالية متوازنة في الربح والخسارة', () => {
  const rows = (salaries) => [
    { name: 'البنك', kind: 'currentAsset', amount: 23600 - salaries },
    { name: 'رأس المال', kind: 'capital', amount: 20000 },
    { name: 'إيرادات', kind: 'revenue', amount: 3000 },
    { name: 'دائنون', kind: 'currentLiability', amount: 1000 },
    { name: 'رواتب', kind: 'expense', amount: salaries },
    { name: 'مسحوبات', kind: 'drawings', amount: 400 },
  ];
  for (const [salaries, income] of [[900, 2100], [5000, -2000]]) {
    const r = build(rows(salaries));
    assert.ok(r.balanced);
    assert.equal(r.netIncome, income);
    assert.equal(r.totalAssets, r.totalLiabilities + r.equity);
    for (const c of r.closing) {
      const total = (side) => side.reduce((s, l) => s + l.amount, 0);
      assert.equal(total(c.debit), total(c.credit), c.title);
    }
  }
  assert.equal(build([]).balanced, false);
  assert.equal(guessKind('مصروف الرواتب'), 'expense');
  assert.equal(guessKind('المسحوبات الشخصية'), 'drawings');
});

test('ملفات البيانات صالحة', async () => {
  const { videos } = await readJson('data/videos.json');
  assert.ok(videos.length >= 16);
  assert.equal(new Set(videos.map((v) => v.id)).size, videos.length);
  const keys = new Set(LESSON_INDEX.map((l) => l.key));
  for (const v of videos) {
    assert.match(v.id, /^[\w-]{11}$/);
    assert.ok(v.title && v.description && !Number.isNaN(Date.parse(v.published)), v.id);
    assert.ok(v.duration === undefined || /^PT(\d+H)?(\d+M)?(\d+S)?$/.test(v.duration), v.id);
    assert.ok(['foundation', 'full', 'summary', 'worksheet', 'review'].includes(v.kind), v.id);
    for (const k of v.lessons) assert.ok(keys.has(k), `${v.id}: ${k}`);
  }
  const jo = await readJson('data/joacademy.json');
  for (const [id, c] of Object.entries(jo.courses)) assert.match(c.duration, /^\d+:\d\d$/, id);
});

test('النسخة النصية من الصفحة', () => {
  const md = toMarkdown(
    `<header>القائمة</header><main><nav class="doc-crumbs">المسار</nav><h1>العنوان<span>، تكملة</span></h1>
    <p>نص <strong>مهم</strong>، و<a href="../about/">رابط</a> &amp; <a href="https://wa.me/962700000000">واتساب</a></p>
    <ol class="lesson-steps"><li>تنقل</li></ol><svg aria-hidden="true"><path d="M0 0"></path></svg><script type="module">x</script>
    <div><span>1</span><h2>الوحدة<span>اسمها</span></h2></div>
    <ul><li><a href="#x"><b>بطاقة</b><small>وصف</small></a></li><li>ثانٍ<ul><li>فرعي</li></ul></li></ul>
    <table><caption>جدول</caption><thead><tr><th scope="col">أ</th><th>ب</th></tr></thead><tbody><tr><td>1|2</td><td><br/>3</td></tr></tbody></table>
    <details><summary><b>1</b> سؤال</summary><p>جواب</p></details></main><footer>التذييل</footer>`,
    'https://example.com/lessons/'
  );
  assert.equal(
    md,
    `# العنوان، تكملة

نص **مهم**، و[رابط](https://example.com/about/) & [واتساب](https://example.com/contact/)

## الوحدة اسمها

- [**بطاقة** وصف](https://example.com/lessons/#x)
- ثانٍ
  - فرعي

**جدول**

| أ | ب |
| --- | --- |
| 1\\|2 | 3 |

**1 سؤال**

جواب
`
  );
});
