/**
 * روابط داخل الشرح: أول ذكر لمصطلح يشرحه درس آخر يصبح رابطاً إلى ذلك الدرس.
 * الكلام نفسه لا يتغير، ولا تُضاف قوائم جديدة إلى الصفحة.
 */
const TERMS: Record<string, string[]> = {
  'accounting-cycle': ['الدورة المحاسبية'],
  'double-entry': ['نظرية القيد المزدوج', 'القيد المزدوج'],
  'journal-entries': ['القيود المحاسبية', 'القيد المركب'],
  'general-journal': ['دفتر اليومية'],
  ledger: ['دفتر الأستاذ'],
  'trial-balance': ['ميزان المراجعة'],
  'financial-statements': ['القوائم المالية', 'قائمة الدخل', 'قائمة المركز المالي'],
  'closing-accounts': ['إقفال الحسابات', 'قيود الإقفال'],
  'financial-analysis': ['التحليل المالي'],
  'financial-ratios': ['النسب المالية', 'نسبة التداول'],
  'financial-markets': ['الأسواق المالية', 'بورصة عمّان'],
  'financial-assets': ['الأصول المالية', 'الأسهم والسندات'],
  'central-bank-monetary-policy': ['البنك المركزي الأردني والسياسة النقدية', 'البنك المركزي الأردني'],
  'banking-financial-stability': ['الاستقرار المصرفي', 'الاستقرار المالي'],
  'international-financial-institutions': ['المؤسسات المالية الدولية'],
  'international-monetary-fund': ['صندوق النقد الدولي'],
  'world-bank': ['البنك الدولي'],
  'financial-sustainability': ['الاستدامة المالية'],
  'financial-sustainability-challenges': ['تحديات الاستدامة المالية', 'التكنولوجيا المالية'],
  'green-economy': ['الاقتصاد الأخضر', 'التمويل الأخضر', 'السندات الخضراء'],
  'generative-ai': ['الذكاء الاصطناعي التوليدي'],
  'generative-ai-in-finance': ['الاحتيال الإلكتروني'],
  'ai-data-privacy': ['خصوصية البيانات'],
  'ai-business-ethics': ['أخلاقيات الأعمال'],
  'economic-and-fiscal-policy': ['السياسات الاقتصادية', 'السياسة المالية'],
  'fiscal-policy-effects': ['السياسة المالية التوسعية', 'السياسة المالية الانكماشية'],
  'monetary-policy-effects': ['السياسة النقدية'],
  'trade-and-industrial-policy': ['السياسة التجارية', 'السياسة الصناعية'],
};
export const TERM_SLUGS = Object.keys(TERMS);

const SLUG_OF = new Map(Object.entries(TERMS).flatMap(([slug, terms]) => terms.map((t) => [t, slug] as const)));
// الأطول أولاً، حتى لا يسبق «السياسة المالية» مصطلح «السياسة المالية التوسعية». وحرف العطف أو الجر يبقى داخل الرابط
const TERM = new RegExp(
  `(?<![\\p{L}\\p{M}])[وفبك]?(${[...SLUG_OF.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\p{L}\\p{M}])`,
  'gu'
);

const PAGES = /^(lessons|tools|summaries)\/[^/]+\/$|^(financial-literacy|semester-2|book-2008-vs-2009|videos)\/$/;
/** لا روابط داخل العناوين والأزرار والقوائم والبطاقات التي هي رابط كامل */
const SKIP_TAG = /^(a|button|h[1-6]|summary|nav|aside|header|label|caption|th|figure|script|style|svg|form|select|output)$/;
const SKIP_ATTR = /class="[^"]*(doc-cards|lesson-refs|doc-byline|no-print)|id="[\w-]+-app"/;
const VOID = /^(br|img|input|hr|wbr|source|meta|link)$/;
const TEXT_IN = /^(p|li|td)$/;
export const MAX_LINKS = 6;

export function linkTerms(html: string, root: string, path: string): string {
  if (!PAGES.test(path)) return html;
  const start = html.indexOf('<main');
  const end = html.indexOf('</main>');
  if (start < 0 || end < 0) return html;
  const main = html.slice(start, end);
  // درس الصفحة نفسها، وما له رابط داخل محتواها أصلاً (القائمة الجانبية لا تُحسب)
  const inBody = main.replace(/<aside[\s\S]*?<\/aside>/g, '');
  const done = new Set(TERM_SLUGS.filter((slug) => path === `lessons/${slug}/` || inBody.includes(`lessons/${slug}/"`)));
  const stack: { tag: string; skip: boolean; text: boolean }[] = [];
  let left = MAX_LINKS;
  const out = main.replace(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+/g, (token, close, name, attrs) => {
    const top = stack[stack.length - 1];
    if (!name) {
      if (!left || !top || top.skip || !top.text) return token;
      return token.replace(TERM, (word: string, term: string) => {
        const slug = SLUG_OF.get(term)!;
        if (!left || done.has(slug)) return word;
        done.add(slug);
        left--;
        return `<a href="${root}lessons/${slug}/">${word}</a>`;
      });
    }
    const tag = name.toLowerCase();
    if (close) {
      if (top?.tag !== tag) throw new Error(`وسم مغلق في غير مكانه: ${tag} في ${path}`);
      stack.pop();
    } else if (!VOID.test(tag) && !attrs.endsWith('/')) {
      stack.push({
        tag,
        skip: !!top?.skip || SKIP_TAG.test(tag) || SKIP_ATTR.test(attrs),
        text: !!top?.text || TEXT_IN.test(tag),
      });
    }
    return token;
  });
  return html.slice(0, start) + out + html.slice(end);
}
