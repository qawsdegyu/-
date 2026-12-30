import { LETTERS, type Question } from '../questions';

/** سؤال اختيار من متعدد. يوضع داخل عنصر class="mcq" وعليه data-answer، ويجعله src/tools/mcq.ts تفاعلياً */
export function Mcq({ item }: { item: Question }) {
  return (
    <>
      <p className="mcq-q">{item.q}</p>
      <ul className="mcq-options">
        {item.options.map((o, i) => (
          <li key={o}>
            <b>{LETTERS[i]})</b> <span>{o}</span>
          </li>
        ))}
      </ul>
      <details>
        <summary>الإجابة والتفسير</summary>
        <p>
          <strong>
            {LETTERS[item.answer]}) {item.options[item.answer]}.
          </strong>{' '}
          {item.why}
        </p>
      </details>
    </>
  );
}
