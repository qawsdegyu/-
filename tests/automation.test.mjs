// سكربتات التشغيل التلقائي على صفحات مصغرة وخادم محلي، دون اتصال بالإنترنت
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { judge } from '../automation/ai-visibility.mjs';
import { whatsNew } from '../automation/check.mjs';
import { card, isPublished, pick, semesterOn } from '../automation/daily.mjs';
import { blocksAll, monitor } from '../automation/monitor.mjs';
import { opportunities } from '../automation/rankings.mjs';
import { html as reportHtml, todo } from '../automation/report.mjs';
import { changedPaths, indexNow, waitUntilLive } from '../automation/submit.mjs';
import * as jo from '../automation/sync-joacademy.mjs';
import * as yt from '../automation/sync-youtube.mjs';
import { LETTERS, QUESTIONS } from '../src/seo/questions.ts';

const serve = async (handler) => {
  const server = createServer(handler);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => (server.closeAllConnections(), server.close(r))) };
};

test('يوتيوب: يعرف الدرس والنوع من عناوين حقيقية', () => {
  const cases = [
    ['ملخص الدرس السادس | ميزان المراجعة 🔥 | الثقافة المالية جيل 2009 | الأستاذ مختار ياسين', 'summary', ['l6'], 'ملخص ميزان المراجعة'],
    ['الثقافة المالية | الأصول المالية (الجزء الأول) | الأستاذ مختار ياسين', 'full', ['u3l2'], 'شرح الأصول المالية: الجزء الأول'],
    ['حل ورقة عمل القوائم المالية | الدرس الأول | الثقافة المالية 2009 | الأستاذ مختار ياسين', 'worksheet', ['u2l1'], 'حل ورقة عمل القوائم المالية'],
    ['مراجعة الوحدة الأولى كاملة 🔥 | الثقافة المالية توجيهي 2009 | الأستاذ مختار ياسين', 'review', ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'], 'مراجعة الوحدة الأولى'],
    ['شرح صندوق النقد الدولي | الثقافة المالية 2009 | الأستاذ مختار ياسين', 'full', ['s2u4l2'], 'شرح صندوق النقد الدولي'],
    ['ملخص خصوصية البيانات | الثقافة المالية 2009 | الأستاذ مختار ياسين', 'summary', ['s2u6l3'], 'ملخص الذكاء الاصطناعي التوليدي وخصوصية البيانات'],
    ['السياسة النقدية: أدواتها وتأثيرها والبنك المركزي | الفصل الثاني | الثقافة المالية 2009', 'full', ['s2u7l3'], 'شرح السياسة النقدية: أدواتها وتأثيرها'],
    ['البنك المركزي والسياسة النقدية | الثقافة المالية 2009 | الأستاذ مختار ياسين', 'full', ['u3l3'], 'شرح البنك المركزي والسياسة النقدية'],
    ['مراجعة الوحدة الرابعة كاملة | الثقافة المالية توجيهي 2009', 'review', ['s2u4l1', 's2u4l2', 's2u4l3'], 'مراجعة الوحدة الرابعة'],
  ];
  for (const [title, kind, lessons, shown] of cases) {
    const v = yt.classify(title);
    assert.deepEqual([v.kind, v.lessons, v.title], [kind, lessons, shown], title);
  }
});

test('يوتيوب: يتجاهل الدعاية والأجيال السابقة', () => {
  assert.equal(yt.classify('جزء من ملخص الأسواق المالية ، لتحصل عليها علق بكلمة تم').skip, 'promo');
  assert.equal(yt.classify('🔥 مكثف الوحدة الثانية | الدرس الأول | الثقافة المالية 2008 | الأستاذ مختار ياسين').skip, 'old');
  assert.equal(yt.classify('لقاء خاص | الأستاذ مختار ياسين').skip, 'unknown');
  // عبارة مشتركة بين درسين: تُذكر في التقرير ولا تُنشر بالتخمين
  assert.equal(yt.classify('شرح السياسة المالية | الثقافة المالية 2009 | الأستاذ مختار ياسين').skip, 'unknown');
});

test('يوتيوب: يضيف الجديد ولا يمس القديم', () => {
  const entry = (id, title, link = 'watch?v=') =>
    `<entry><yt:videoId>${id}</yt:videoId><title>${title}</title><link rel="alternate" href="https://www.youtube.com/${link}${id}"/><published>2026-12-20T10:00:00+00:00</published></entry>`;
  const feed = yt.parseFeed(
    `<feed>${entry('aaaaaaaaaaa', 'ملخص النسب المالية &amp; أمثلة')}${entry('bbbbbbbbbbb', 'ملخص الترصيد', 'shorts/')}${entry('ccccccccccc', 'موجود')}${entry('ddddddddddd', 'لقاء خاص')}</feed>`
  );
  assert.equal(feed.length, 3);
  const old = { id: 'ccccccccccc', title: 'عنواني', kind: 'full', lessons: ['l1'], published: '2026-09-01T00:00:00Z', description: 'x' };
  const r = yt.merge([old], feed, Date.parse('2026-12-25'));
  assert.deepEqual(r.added.map((v) => v.id), ['aaaaaaaaaaa']);
  assert.deepEqual(r.unmatched.map((v) => v.id), ['ddddddddddd']);
  assert.equal(r.videos[0], old);
});

test('سؤال اليوم: من الفصل الحالي، ويدور على الدروس، ولا يتكرر قبل أن تنتهي الأسئلة', () => {
  const days = [];
  const start = Date.parse('2026-12-30');
  for (let i = 0; i < QUESTIONS.length; i++) {
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    days.push({ date, id: pick(days, date) });
  }
  assert.equal(new Set(days.map((d) => d.id)).size, QUESTIONS.length);
  const semester = (d) => (d.id.startsWith('s2') ? 2 : 1);
  for (const d of days.slice(0, 100)) assert.equal(semester(d), semesterOn(d.date), d.date);
  const lesson = (d) => d.id.slice(0, d.id.lastIndexOf('-'));
  for (let i = 1; i < 100; i++) assert.notEqual(lesson(days[i]), lesson(days[i - 1]), days[i].date);
  // بعد انتهاء الأسئلة يعود إلى أقدمها ظهوراً
  assert.equal(semester({ id: pick(days, '2027-10-01') }), 1);
  assert.equal(pick(days, '2027-10-01'), days.find((d) => semester(d) === 1).id);
});

test('سؤال اليوم: لا يضيف سؤالين ليوم واحد', () => {
  const days = [{ date: '2026-12-30', id: 'l1-1' }];
  assert.equal(isPublished([], '2026-12-30'), false);
  assert.equal(isPublished(days, '2026-12-30'), true);
  assert.equal(isPublished(days, '2026-12-31'), false);
});

test('صورة سؤال اليوم: السؤال وخياراته فقط، بلا إجابة ولا تفسير', () => {
  for (const q of QUESTIONS) {
    const { html, file } = card({ date: '2026-12-30', id: q.id }, { style: '', portrait: '', site: 'example.com' });
    assert.equal(file, 'images/daily/2026-12-30.jpg');
    assert.equal(html.split('<li>').length - 1, LETTERS.length, q.id);
    assert.ok(!html.includes(q.why) && html.includes('example.com/daily'), q.id);
  }
});

test('الفحص كل ساعة: يبدأ التشغيل الكامل عند سؤال يوم جديد أو فيديو شرح جديد فقط', async () => {
  const days = [{ date: '2026-12-30', id: 'l1-1' }];
  const channel = (added) => async () => ({ added: added.map((title) => ({ title })) });
  assert.equal(await whatsNew({ days, date: '2026-12-30', channel: channel([]) }), '');
  assert.match(await whatsNew({ days, date: '2026-12-31', channel: channel([]) }), /سؤال/);
  assert.match(await whatsNew({ days, date: '2026-12-30', channel: channel(['ملخص الترصيد']) }), /ملخص الترصيد/);
});

test('جو أكاديمي: يقرأ الأرقام ويرفض غير المنطقي', () => {
  const page = '<script type="application/ld+json">{"@type":"Course","offers":{"price":"45"}}</script><span>مدة الدورة:<!-- --> <bdi class="x">30:10:44</bdi></span>';
  assert.deepEqual(jo.parseCourse(page), { price: 45, duration: '30:10' });
  assert.equal(jo.parseCourse('<html></html>'), null);
  const teacher = '"interactionType":{"@type":"FollowAction"},"userInteractionCount":5300}<strong class="a">13</strong><span class="b">دورة متاحة</span>';
  assert.deepEqual(jo.parseTeacher(teacher), { followers: 5300, coursesCount: 13 });

  const old = { followers: 5278, coursesCount: 12, courses: { a: { price: 50, duration: '28:56' }, b: { duration: '10:00' } } };
  const good = jo.merge(old, { followers: 5300, coursesCount: 13 }, { a: { price: 45, duration: '30:10' }, b: { price: 5, duration: '10:00' } });
  assert.deepEqual(good.next, { followers: 5300, coursesCount: 13, courses: { a: { price: 45, duration: '30:10' }, b: { duration: '10:00' } } });
  assert.equal(good.changes.length, 3);
  const bad = jo.merge(old, { followers: 3, coursesCount: undefined }, { a: { price: 9999, duration: '0:01' }, b: null });
  assert.deepEqual(bad.next, old);
});

test('الإرسال: الصفحات المتغيرة والجديدة والمحذوفة فقط', async () => {
  assert.deepEqual(changedPaths({ '': 'a', 'x/': 'b', 'old/': 'c' }, { '': 'a', 'x/': 'B', 'new/': 'd' }), ['x/', 'new/', 'old/']);
  let body;
  const api = await serve(async (req, res) => {
    let text = '';
    for await (const chunk of req) text += chunk;
    body = JSON.parse(text);
    res.writeHead(202).end();
  });
  const status = await indexNow({ site: 'https://example.com', key: 'abcdef12', paths: ['', 'x/'], endpoint: api.url });
  await api.close();
  assert.equal(status, 202);
  assert.deepEqual(body, {
    host: 'example.com',
    key: 'abcdef12',
    keyLocation: 'https://example.com/abcdef12.txt',
    urlList: ['https://example.com/', 'https://example.com/x/'],
  });
});

test('الإرسال: ينتظر ظهور النسخة الجديدة', async () => {
  let calls = 0;
  const site = await serve((_, res) => res.end(JSON.stringify({ build: ++calls >= 3 ? 'new' : 'old' })));
  assert.equal(await waitUntilLive(site.url, 'new', { tries: 4, wait: 5 }), true);
  assert.equal(await waitUntilLive(site.url, 'other', { tries: 2, wait: 5 }), false);
  await site.close();
});

test('المراقبة: موقع سليم ثم موقع فيه أعطال', async () => {
  let broken = false;
  const site = await serve((req, res) => {
    const base = `http://${req.headers.host}`;
    const page = (path, extra = '') =>
      `<title>عنوان طويل للصفحة</title><link rel="canonical" href="${base}/${path}">${extra}<script type="application/ld+json">{"@type":"WebPage"}</script>`;
    const files = {
      '/robots.txt': broken ? 'User-agent: *\nDisallow: /' : 'User-agent: *\nAllow: /',
      '/sitemap.xml': `<loc>${base}/</loc><loc>${base}/a/</loc>`,
      '/key12345.txt': 'key12345',
      '/': page(''),
      '/a/': broken ? undefined : page('a/'),
    };
    if (broken) files['/'] = page('wrong/', '<meta name="robots" content="noindex">');
    const file = files[req.url];
    res.writeHead(file === undefined ? 404 : 200).end(file);
  });
  const options = { external: false, site: site.url, key: 'key12345' };
  const good = await monitor(options);
  assert.deepEqual(good.problems, []);
  assert.equal(good.pages, 2);
  broken = true;
  const bad = await monitor(options);
  assert.equal(bad.problems.length, 4, bad.problems.join('\n'));
  await site.close();
  assert.equal(blocksAll('User-agent: *\nDisallow: /cart'), false);
});

test('الترتيب: يقترح الكلمات القريبة من المراكز الأولى', () => {
  const row = (query, position, impressions, clicks) => ({ query, page: 'p', position, impressions, clicks });
  const out = opportunities([row('قريبة', 8, 100, 1), row('بعيدة', 60, 900, 0), row('أولى بلا نقر', 1.5, 200, 1), row('أولى ناجحة', 1, 200, 90)]);
  assert.deepEqual(out.map((r) => r.query), ['قريبة', 'أولى بلا نقر']);
});

test('الذكاء الاصطناعي: يميّز ذكر الاسم من الاستشهاد بالموقع', () => {
  const block = (text, url) => ({ type: 'text', text, citations: url ? [{ url }] : null });
  assert.deepEqual(judge([block('منهم الأستاذ مُختار ياسين', 'https://site.jo/a/')], 'https://site.jo'), {
    mentioned: true,
    cited: true,
    sources: ['https://site.jo/a/'],
  });
  assert.equal(judge([block('لا أعرف')], 'https://site.jo').mentioned, false);
});

test('التقرير: يعمل قبل النشر، ويمنع إدخال HTML من العناوين', () => {
  assert.match(reportHtml({}), /كل الفحوصات سليمة/);
  const data = { sync: { unmatched: [{ id: 'x', title: '<script>alert(1)</script>' }] } };
  assert.equal(todo(data).length, 1);
  assert.doesNotMatch(reportHtml(data), /<script>/);
});
