import type { ReactNode } from 'react';
import { TXNS, fmt, ledger, neg, type Line, type Txn } from './example';

/** عناصر مشتركة بين صفحات الشرح والملخصات والأدوات */

export function Ext({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function Table({
  caption,
  head,
  rows,
  foot,
  wide,
}: {
  caption: string;
  head: string[];
  rows: ReactNode[][];
  /** صف المجموع */
  foot?: ReactNode[];
  wide?: boolean;
}) {
  return (
    <div className="doc-table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table className={wide ? 'doc-table wide' : 'doc-table'}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot>
            <tr>
              {foot.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** قيد محاسبي بالصيغة المستخدمة في كتاب الطالب */
export function EntryBox({ text, debit, credit }: { text?: ReactNode; debit: Line[]; credit: Line[] }) {
  return (
    <div className="doc-entry">
      {text && <p className="doc-entry-text">{text}</p>}
      {debit.length > 1 && <p className="doc-entry-line">من المذكورين:</p>}
      {debit.map((l) => (
        <p key={l.account} className="doc-entry-line">
          <b>{fmt(l.amount)}</b> {debit.length > 1 ? 'ح/' : 'من ح/'} {l.account}
        </p>
      ))}
      {credit.length > 1 && <p className="doc-entry-line credit">إلى المذكورين:</p>}
      {credit.map((l) => (
        <p key={l.account} className="doc-entry-line credit">
          <b>{fmt(l.amount)}</b> {credit.length > 1 ? 'ح/' : 'إلى ح/'} {l.account}
        </p>
      ))}
    </div>
  );
}

export function Entry({ no }: { no: number }) {
  const t = TXNS.find((x) => x.no === no)!;
  return <EntryBox text={`${t.text}.`} debit={t.debit} credit={t.credit} />;
}

/** قانون على شكل كسر، ونصه مقروء كاملاً للقارئ الآلي ومحركات البحث */
export function Formula({ name, top, bottom, percent }: { name: string; top: string; bottom: string; percent?: boolean }) {
  return (
    <p className="doc-formula">
      <strong>{name}</strong> <span>=</span>{' '}
      <span className="frac">
        <span>{top}</span>
        <span className="sr-only"> ÷ </span>
        <span>{bottom}</span>
      </span>
      {percent && <span dir="ltr"> × 100%</span>}
    </p>
  );
}

/** صفحة حساب في دفتر الأستاذ: المدين على اليمين والدائن على اليسار */
export function LedgerPage({
  account,
  txns = TXNS,
  periodEnd,
  nextPeriod,
}: {
  account: string;
  txns?: Txn[];
  periodEnd: string;
  nextPeriod: string;
}) {
  const l = ledger(account, txns);
  const total = fmt(Math.max(l.debitTotal, l.creditTotal));
  const carried = ['رصيد مرحّل', '', periodEnd];
  const side = (rows: typeof l.debit, prefix: string): ReactNode[][] =>
    rows.map((r) => [fmt(r.amount), `${prefix} ${r.counter}`, String(r.no), r.date]);
  const debitRows = side(l.debit, 'إلى');
  const creditRows = side(l.credit, 'من');
  if (l.balance > 0) creditRows.push([fmt(l.balance), ...carried]);
  if (l.balance < 0) debitRows.push([fmt(-l.balance), ...carried]);
  // أسطر فارغة حتى يقع المجموعان على خط واحد كما في صفحة الأستاذ
  const blank = ['\u00a0', '', '', ''];
  while (debitRows.length < creditRows.length) debitRows.push(blank);
  while (creditRows.length < debitRows.length) creditRows.push(blank);
  const head = ['المبلغ', 'البيان', 'رقم القيد', 'التاريخ'];
  const opening = l.balance !== 0 && (
    <p>
      في أول يوم من المدة التالية ({nextPeriod}) يظهر المبلغ نفسه <strong>رصيداً مدوّراً</strong> في الجانب{' '}
      {l.balance > 0 ? 'المدين' : 'الدائن'}: {fmt(Math.abs(l.balance))} دينار.
    </p>
  );
  return (
    <>
      <div className="doc-t">
        <Table caption={`ح/ ${account}: الجانب المدين`} head={head} rows={debitRows} foot={[total, 'المجموع', '', '']} />
        <Table caption={`ح/ ${account}: الجانب الدائن`} head={head} rows={creditRows} foot={[total, 'المجموع', '', '']} />
      </div>
      {opening}
    </>
  );
}

export interface StatementRow {
  label: ReactNode;
  amount?: number;
  /** نتيجة جزئية أو نهائية */
  strong?: boolean;
  /** مبلغ مطروح يُكتب بين قوسين */
  minus?: boolean;
  /** عنوان قسم بلا مبلغ */
  title?: boolean;
}

/** قائمة مالية: عنوان ثم بنود ثم نتائج */
export function Statement({ caption, rows }: { caption: string; rows: StatementRow[] }) {
  return (
    <div className="doc-table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table className="doc-table doc-statement">
        <caption>{caption}</caption>
        <tbody>
          {rows.map((r, i) =>
            r.title ? (
              <tr key={i} className="title">
                <th scope="colgroup" colSpan={2}>
                  {r.label}
                </th>
              </tr>
            ) : (
              <tr key={i} className={r.strong ? 'strong' : undefined}>
                <td>{r.label}</td>
                <td>{r.amount === undefined ? '' : r.minus ? neg(r.amount) : fmt(r.amount)}</td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

/** تدريب يخفي الحل حتى يطلبه الطالب */
export function Practice({ question, children }: { question: ReactNode; children: ReactNode }) {
  return (
    <details className="doc-quiz doc-practice">
      <summary>{question}</summary>
      <div>{children}</div>
    </details>
  );
}
