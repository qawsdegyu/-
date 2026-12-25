import { button, el, mount } from './dom';
import { parseNumber } from './number';
import { FIELDS, computeRatios, conflicts, labelOf, show, type RatioInput } from './ratiosCore';

mount('ratios-app', (root) => {
  const example = JSON.parse(root.dataset.example ?? '{}') as RatioInput;
  const inputs = new Map(
    FIELDS.map((f) => [
      f.key,
      el('input', {
        id: `r-${f.key}`,
        type: 'text',
        inputmode: f.key === 'netIncome' ? 'text' : 'decimal',
        autocomplete: 'off',
        'aria-describedby': `r-${f.key}-hint`,
        oninput: () => render(),
      }),
    ])
  );
  const notes = el('div', { class: 'tool-notes', role: 'status' });
  const out = el('div', { class: 'tool-results', 'aria-live': 'polite' });

  const read = (): { input: RatioInput; bad: string[] } => {
    const input: RatioInput = {};
    const bad: string[] = [];
    for (const [key, node] of inputs) {
      const text = node.value.trim();
      const value = text ? parseNumber(text) : undefined;
      const invalid = (text !== '' && value === undefined) || (value !== undefined && value < 0 && key !== 'netIncome');
      node.toggleAttribute('aria-invalid', invalid);
      if (invalid) bad.push(`اكتب رقماً صحيحاً موجباً في خانة «${labelOf(key)}».`);
      else if (value !== undefined) input[key] = value;
    }
    return { input, bad };
  };

  const render = () => {
    const { input, bad } = read();
    notes.replaceChildren(...[...bad, ...conflicts(input)].map((t) => el('p', {}, t)));
    out.replaceChildren(
      ...computeRatios(input).map(({ def, value, missing }) =>
        el(
          'section',
          { class: value === undefined ? 'tool-card empty' : 'tool-card' },
          el('h3', {}, def.name),
          el('p', { class: 'tool-value' }, value === undefined ? '—' : show(value, def.percent)),
          el(
            'p',
            {},
            value !== undefined
              ? def.read(value)
              : missing.length
                ? `ينقص: ${missing.map(labelOf).join('، ')}.`
                : `لا تُحسب عندما تكون ${labelOf(def.bottom)} صفراً أو سالبة.`
          )
        )
      )
    );
  };

  const fill = (values: RatioInput) => {
    for (const [key, node] of inputs) node.value = values[key] === undefined ? '' : String(values[key]);
    render();
  };

  root.append(
    el(
      'div',
      { class: 'tool-grid' },
      ...FIELDS.map((f) =>
        el(
          'div',
          { class: 'tool-field' },
          el('label', { for: `r-${f.key}` }, f.label),
          inputs.get(f.key)!,
          el('small', { id: `r-${f.key}-hint` }, f.hint)
        )
      )
    ),
    el(
      'div',
      { class: 'doc-actions' },
      button('جرّب المثال', () => fill(example)),
      button('امسح الأرقام', () => fill({}), 'btn-ivory')
    ),
    notes,
    out
  );
  render();
});
