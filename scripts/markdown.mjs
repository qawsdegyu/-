// يحوّل محتوى الصفحة إلى Markdown لأدوات الذكاء الاصطناعي التي تطلبه (Accept: text/markdown).
// يعمل على HTML الذي تولّده React فقط: وسوم مغلقة وخصائص بين علامتي اقتباس.
const VOID = new Set(['img', 'br', 'hr', 'input', 'source', 'meta', 'link', 'wbr']);
const SKIP = new Set(['script', 'style', 'svg', 'button', 'input', 'select', 'textarea', 'form', 'img']);
const SKIP_CLASS = /\b(doc-crumbs|doc-toc|lesson-toc|skip-link|no-print|lesson-steps|lesson-unit)\b/;
const INLINE = new Set(['a', 'b', 'strong', 'em', 'i', 'span', 'small', 'time', 'data', 'bdi', 'br', 'code', 'sub', 'sup', 'mark', 'label', 'abbr']);

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

function parse(html) {
  const root = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  for (const [, close, tag, attrs, text] of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(\/?)([a-z][\w-]*)((?:\s+[^\s=>/]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/gi)) {
    const top = stack.at(-1);
    if (text !== undefined) top.children.push(decode(text));
    else if (close) {
      if (top.tag !== tag) throw new Error(`وسم غير مغلق: <${top.tag}> قبل </${tag}>`);
      stack.pop();
    } else {
      const node = { tag, attrs: Object.fromEntries([...attrs.matchAll(/([^\s=]+)(?:="([^"]*)")?/g)].map((m) => [m[1], decode(m[2] ?? '')])), children: [] };
      top.children.push(node);
      if (!VOID.has(tag)) stack.push(node);
    }
  }
  if (stack.length > 1) throw new Error(`وسم غير مغلق: <${stack.at(-1).tag}>`);
  return root;
}

/** يعيد نص Markdown لمحتوى <main>، وروابطه كاملة */
export function toMarkdown(html, pageUrl) {
  const main = /<main[\s\S]*<\/main>/.exec(html)?.[0];
  if (!main) throw new Error(`${pageUrl}: لا يوجد <main>`);
  const hidden = (n) =>
    typeof n !== 'string' && (SKIP.has(n.tag) || n.attrs['aria-hidden'] === 'true' || SKIP_CLASS.test(n.attrs.class ?? ''));
  const isInline = (n) => typeof n === 'string' || (INLINE.has(n.tag) && n.children.every((c) => hidden(c) || isInline(c)));
  const tidy = (s) => s.replace(/[ \t\n]+/g, ' ').trim();
  const wrap = (s, mark) => (tidy(s) ? `${mark}${tidy(s)}${mark}` : '');

  // التواصل عبر واتساب فقط، ورقم الأستاذ لا يُكتب نصاً في الموقع، فيُحوَّل رابطه إلى صفحة التواصل
  const link = (href) => new URL(/^https:\/\/wa\.me\//.test(href) ? '/contact/' : href, pageUrl).href;

  const inline = (nodes) => {
    let out = '';
    let last;
    for (const n of nodes) {
      if (typeof n === 'string') {
        out += n;
        last = undefined;
        continue;
      }
      if (hidden(n)) continue;
      // يفصل بينها التنسيق لا المسافة، مثل اسم البطاقة ووصفها
      const text = inline(n.children);
      if ((last || n.tag === 'span' || n.tag === 'small') && /[\p{L}\p{N}*)]$/u.test(out) && /^\s*[\p{L}\p{N}«(+@]/u.test(text)) out += ' ';
      last = n;
      if (n.tag === 'br') out += ' ';
      else if (n.tag === 'a' && n.attrs.href) out += tidy(text) ? `[${tidy(text)}](${link(n.attrs.href)})` : '';
      else if (n.tag === 'b' || n.tag === 'strong') out += wrap(text, '**');
      else if (n.tag === 'em' || n.tag === 'i') out += wrap(text, '*');
      else if (n.tag === 'code') out += wrap(text, '`');
      else out += text;
    }
    return out;
  };

  const find = (n, tag) => (typeof n === 'string' ? [] : n.children.flatMap((c) => (typeof c === 'string' ? [] : c.tag === tag ? [c] : find(c, tag))));
  const cell = (n) => tidy(blocks(n.children).join(' ')).replace(/\|/g, '\\|');
  const table = (n) => {
    const rows = find(n, 'tr').map((r) => r.children.filter((c) => c.tag === 'td' || c.tag === 'th').map(cell));
    const width = Math.max(...rows.map((r) => r.length));
    const line = (r) => `| ${Array.from({ length: width }, (_, i) => r[i] ?? '').join(' | ')} |`;
    const head = find(n, 'thead').length ? rows.shift() : [];
    const caption = find(n, 'caption').map((c) => `**${tidy(inline(c.children))}**`);
    return [...caption, [line(head), line(Array(width).fill('---')), ...rows.map(line)].join('\n')];
  };

  const list = (n) =>
    n.children
      .filter((c) => c.tag === 'li')
      .map((li, i) => blocks(li.children).join('\n').replace(/\n/g, '\n  ').replace(/^/, n.tag === 'ol' ? `${i + 1}. ` : '- '))
      .join('\n');

  const block = (n) => {
    if (hidden(n)) return [];
    if (/^h[1-6]$/.test(n.tag)) return [`${'#'.repeat(Number(n.tag[1]))} ${tidy(inline(n.children))}`];
    if (n.tag === 'ul' || n.tag === 'ol') return [list(n)];
    if (n.tag === 'table') return table(n);
    if (n.tag === 'iframe') return n.attrs.src ? [`[${n.attrs.title || 'فيديو'}](${n.attrs.src})`] : [];
    if (n.tag === 'dl') {
      const terms = find(n, 'dt').map((t) => tidy(inline(t.children)));
      const details = find(n, 'dd').map((d) => tidy(blocks(d.children).join(' ')));
      return [terms.map((t, i) => `- **${t}:** ${details[i] ?? ''}`).join('\n')];
    }
    if (n.tag === 'summary' && n.children.every((c) => isInline(c) || hidden(c))) return [wrap(inline(n.children).replaceAll('**', ''), '**')];
    return blocks(n.children);
  };

  /** نص متتابع يصير فقرة، وكل عنصر كتلي يبقى وحده */
  function blocks(nodes) {
    const out = [];
    let run = [];
    const flush = () => {
      const text = tidy(inline(run));
      if (text) out.push(text);
      run = [];
    };
    for (const n of nodes) {
      if (isInline(n)) run.push(n);
      else {
        flush();
        out.push(...block(n));
      }
    }
    flush();
    // رقم الوحدة المرسوم بجانب عنوانها لا معنى له وحده
    return out.filter((text, i) => text && !(/^\d+$/.test(text) && out[i + 1]?.startsWith('#')));
  }

  return blocks(parse(main).children).join('\n\n') + '\n';
}

/** عنوان الدرس وشرحه بأمثلته وجداوله، دون الملخص والأسئلة الشائعة لأنهما مذكوران قبله في الملف نفسه */
export function lessonText(markdown, url) {
  const title = /^# (.+)$/m.exec(markdown)?.[1];
  const [body] = markdown.slice(markdown.search(/^## /m)).split(/^## (?:فيديوهات أخرى على الدرس|ملخص مصور للدرس)$/m);
  if (!title || body.trim().length < 300) throw new Error(`${url}: لم يُستخرج شرح الدرس`);
  return `### ${title}\n\nالرابط: ${url}\n\n${body.trim().replace(/^(#{2,4}) /gm, '##$1 ')}\n`;
}
