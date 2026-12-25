import { button, el, mount } from './dom';
import { fmtNum, parseNumber } from './number';
import { KINDS, build, guessKind, sideOf, type Closing, type Kind, type Line, type Result, type Row } from './statementsCore';

const cell = (n: number) => fmtNum(n);
const minus = (n: number) => `(${fmtNum(n)})`;

function table(caption: string, rows: { label: string; value?: string; look?: 'title' | 'strong' }[]) {
  return el(
    'div',
    { class: 'doc-table-wrap', tabindex: 0, role: 'region', 'aria-label': caption },
    el(
      'table',
      { class: 'doc-table doc-statement' },
      el('caption', {}, caption),
      el(
        'tbody',
        {},
        ...rows.map((r) =>
          r.look === 'title'
            ? el('tr', { class: 'title' }, el('th', { scope: 'colgroup', colspan: 2 }, r.label))
            : el('tr', { class: r.look }, el('td', {}, r.label), el('td', {}, r.value ?? ''))
        )
      )
    )
  );
}

const lines = (list: Line[]) => list.map((l) => ({ label: l.name, value: cell(l.amount) }));

function entry(c: Closing) {
  const many = (list: Line[], word: string, look: string) => [
    ...(list.length > 1 ? [el('p', { class: `doc-entry-line ${look}` }, `${word} المذكورين:`)] : []),
    ...list.map((l) =>
      el('p', { class: `doc-entry-line ${look}` }, el('b', {}, cell(l.amount)), ` ${list.length > 1 ? 'ح/' : `${word} ح/`} ${l.name}`)
    ),
  ];
  return el(
    'div',
    { class: 'doc-entry' },
    el('p', { class: 'doc-entry-text' }, c.title),
    ...many(c.debit, 'من', ''),
    ...many(c.credit, 'إلى', 'credit')
  );
}

function results(r: Result, rows: Row[]) {
  const side = (which: 'debit' | 'credit') => rows.filter((x) => sideOf(x.kind) === which);
  const net = r.netIncome >= 0 ? 'صافي الربح' : 'صافي الخسارة';
  const abs = Math.abs(r.netIncome);
  return [
    table('ميزان المراجعة بالأرصدة', [
      { label: 'الأرصدة المدينة', look: 'title' },
      ...lines(side('debit')),
      { label: 'المجموع', value: cell(r.debitTotal), look: 'strong' },
      { label: 'الأرصدة الدائنة', look: 'title' },
      ...lines(side('credit')),
      { label: 'المجموع', value: cell(r.creditTotal), look: 'strong' },
    ]),
    table('قائمة الدخل', [
      { label: 'الإيرادات', look: 'title' },
      ...lines(r.revenues),
      { label: 'إجمالي الإيرادات', value: cell(r.totalRevenue), look: 'strong' },
      { label: 'المصروفات', look: 'title' },
      ...lines(r.expenses),
      { label: 'إجمالي المصروفات', value: minus(r.totalExpense), look: 'strong' },
      { label: net, value: r.netIncome < 0 ? minus(abs) : cell(abs), look: 'strong' },
    ]),
    table('قائمة حقوق الملكية', [
      { label: 'رأس المال', value: cell(r.capital) },
      { label: net, value: r.netIncome < 0 ? minus(abs) : cell(abs) },
      { label: 'المسحوبات الشخصية', value: minus(r.drawings) },
      { label: 'حقوق الملكية في نهاية المدة', value: cell(r.equity), look: 'strong' },
    ]),
    table('قائمة المركز المالي', [
      ...r.groups.flatMap((g) => [
        { label: g.title, look: 'title' as const },
        ...lines(g.lines),
        { label: `مجموع ${g.title}`, value: cell(g.total), look: 'strong' as const },
      ]),
      { label: 'إجمالي الأصول', value: cell(r.totalAssets), look: 'strong' },
      ...r.debts.flatMap((g) => [
        { label: g.title, look: 'title' as const },
        ...lines(g.lines),
        { label: `مجموع ${g.title}`, value: cell(g.total), look: 'strong' as const },
      ]),
      { label: 'حقوق الملكية', value: cell(r.equity) },
      { label: 'إجمالي الالتزامات وحقوق الملكية', value: cell(r.totalLiabilities + r.equity), look: 'strong' },
    ]),
    el('h3', {}, 'قيود الإقفال'),
    ...r.closing.map(entry),
  ];
}

mount('statements-app', (root) => {
  const example = JSON.parse(root.dataset.example ?? '[]') as Row[];
  const body = el('tbody');
  const notes = el('div', { class: 'tool-notes', role: 'status' });
  const out = el('div', { class: 'tool-output' });
  let serial = 0;

  const addRow = (row?: Row) => {
    const n = ++serial;
    const name = el('input', { type: 'text', 'aria-label': `اسم الحساب ${n}`, value: row?.name ?? '', autocomplete: 'off' });
    const kind = el(
      'select',
      { 'aria-label': `نوع الحساب ${n}` },
      el('option', { value: '' }, 'النوع'),
      ...KINDS.map((k) => el('option', { value: k.kind, selected: row?.kind === k.kind }, k.label))
    );
    const amount = el('input', {
      type: 'text',
      inputmode: 'decimal',
      'aria-label': `الرصيد ${n}`,
      value: row ? String(row.amount) : '',
      autocomplete: 'off',
    });
    name.addEventListener('change', () => {
      if (!kind.value) kind.value = guessKind(name.value) ?? '';
      render();
    });
    kind.addEventListener('change', render);
    amount.addEventListener('input', render);
    const tr = el(
      'tr',
      {},
      el('td', {}, name),
      el('td', {}, kind),
      el('td', {}, amount),
      el(
        'td',
        {},
        el('button', { type: 'button', class: 'tool-remove', 'aria-label': `احذف السطر ${n}`, onclick: () => (tr.remove(), render()) }, '×')
      )
    );
    body.append(tr);
    return name;
  };

  const read = () => {
    const rows: Row[] = [];
    const problems: string[] = [];
    for (const tr of body.rows) {
      const [name, amount] = tr.querySelectorAll('input');
      const kind = tr.querySelector('select')!;
      const label = name.value.trim();
      const text = amount.value.trim();
      if (!label && !text && !kind.value) continue;
      const value = parseNumber(text);
      if (!label || !kind.value || value === undefined || value <= 0) {
        problems.push(`أكمل سطر «${label || 'بلا اسم'}»: الاسم والنوع ورصيد موجب.`);
        continue;
      }
      rows.push({ name: label, kind: kind.value as Kind, amount: value });
    }
    return { rows, problems };
  };

  function render() {
    const { rows, problems } = read();
    const r = build(rows);
    const messages = [...problems];
    if (rows.length && !r.balanced)
      messages.push(
        `الميزان غير متوازن: المدين ${fmtNum(r.debitTotal)} والدائن ${fmtNum(r.creditTotal)}، والفرق ${fmtNum(Math.abs(r.debitTotal - r.creditTotal))}. تظهر القوائم عندما يتوازن.`
      );
    notes.replaceChildren(...messages.map((m) => el('p', {}, m)));
    out.replaceChildren(...(r.balanced && !problems.length ? results(r, rows) : []));
  }

  const load = (rows: Row[]) => {
    body.replaceChildren();
    rows.forEach((r) => addRow(r));
    render();
  };

  root.append(
    el(
      'div',
      { class: 'doc-table-wrap' },
      el(
        'table',
        { class: 'doc-table tool-table' },
        el('caption', {}, 'أرصدة الحسابات'),
        el('thead', {}, el('tr', {}, ...['الحساب', 'النوع', 'الرصيد', 'حذف'].map((h) => el('th', { scope: 'col' }, h)))),
        body
      )
    ),
    el(
      'div',
      { class: 'doc-actions' },
      button('أضف حساباً', () => addRow().focus()),
      button('ابدأ من جديد', () => {
        load([]);
        for (let i = 0; i < 4; i++) addRow();
      }, 'btn-ivory'),
      button('أعد المثال', () => load(example), 'btn-ivory')
    ),
    notes,
    out
  );
  load(example);
});
