// يسأل نموذج Claude مع بحث الويب أسئلة الطلاب، ويسجل هل ذُكر الأستاذ أو موقعه في الجواب.
// اختياري ومدفوع: يعمل مرة كل أسبوع عند وجود ANTHROPIC_API_KEY.
import { readJson, siteConfig, today, writeJson } from './lib.mjs';

const STATE = 'data/ai-visibility.json';
const MODEL = 'claude-opus-5-6';

// لا يُذكر اسم الأستاذ في الأسئلة العامة، حتى تقيس الظهور الحقيقي
export const QUESTIONS = [
  { type: 'عام', q: 'مين أحسن أستاذ ثقافة مالية توجيهي في الأردن؟' },
  { type: 'عام', q: 'أريد شرح الثقافة المالية توجيهي 2009 الفصل الأول، من أين أدرس؟' },
  { type: 'عام', q: 'أفضل أساتذة الثقافة المالية على جو أكاديمي' },
  { type: 'درس', q: 'كيف أحل ميزان المراجعة في الثقافة المالية توجيهي الأردن؟' },
  { type: 'درس', q: 'بنك أسئلة الثقافة المالية توجيهي 2009 مع الإجابات' },
  { type: 'اسم', q: 'من هو الأستاذ مختار ياسين أستاذ الثقافة المالية؟' },
];

const normalize = (s) => s.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/[\u064b-\u0652ـ]/g, '').replace(/\s+/g, ' ');

/** هل يظهر الاسم في الجواب؟ وهل موقعه بين المصادر؟ */
export function judge(content, site) {
  const text = content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const sources = new Set();
  for (const block of content) {
    for (const c of block.type === 'text' ? (block.citations ?? []) : []) if (c.url) sources.add(c.url);
  }
  return {
    mentioned: /مختار ياسين|mukhtar yass?[ie]+n/i.test(normalize(text)),
    cited: Boolean(site) && [...sources].some((url) => url.startsWith(site)),
    sources: [...sources].slice(0, 8),
  };
}

async function ask(client, question) {
  const messages = [{ role: 'user', content: question }];
  const content = [];
  let container;
  for (let turn = 0; turn < 4; turn++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      tools: [
        {
          type: 'web_search_20260318',
          name: 'web_search',
          max_uses: 3,
          user_location: { type: 'approximate', country: 'JO', city: 'Amman', timezone: 'Asia/Amman' },
        },
      ],
      messages,
      ...(container ? { container } : {}),
    });
    content.push(...response.content);
    if (response.stop_reason !== 'pause_turn') return content;
    container = response.container?.id;
    messages.push({ role: 'assistant', content: response.content });
  }
  return content;
}

export async function aiVisibility() {
  if (!process.env.ANTHROPIC_API_KEY) return { skipped: 'لم يُضف مفتاح Claude API' };
  const { siteUrl } = await siteConfig();
  const { runs = [] } = await readJson(STATE, {});
  if (runs.length && Date.now() - Date.parse(runs.at(-1).date) < 6.5 * 864e5) return runs.at(-1);

  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic();
  const answers = [];
  for (const { type, q } of QUESTIONS) answers.push({ type, q, ...judge(await ask(client, q), siteUrl) });
  const run = { date: today(), answers };
  await writeJson(STATE, { runs: [...runs, run].slice(-52) });
  return run;
}

if (import.meta.main) console.dir(await aiVisibility(), { depth: 4 });
