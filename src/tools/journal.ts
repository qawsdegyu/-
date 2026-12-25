import { button, el, mount, shuffle } from './dom';
import { DRILLS, DRILL_ACCOUNTS, type Drill } from './journalData';
import { fmtNum } from './number';

const pick = ([min, max]: [number, number]) => {
  const step = max > 2000 ? 50 : 10;
  return Math.round((min + Math.random() * (max - min)) / step) * step;
};

mount('journal-app', (root) => {
  let queue: Drill[] = [];
  let answered = 0;
  let correct = 0;
  let streak = 0;

  const score = el('p', { class: 'tool-score', 'aria-live': 'polite' });
  const stage = el('div');
  root.append(score, stage);

  const showScore = () => {
    score.textContent = answered
      ? `أجبت ${answered}، والصحيح ${correct}${streak >= 3 ? `، ${streak} إجابات صحيحة متتالية` : ''}.`
      : 'اختر الحساب المدين والحساب الدائن لكل عملية.';
  };

  const next = () => {
    if (!queue.length) queue = shuffle(DRILLS);
    const drill = queue.shift()!;
    const amount = fmtNum(pick(drill.range));

    // خيارات قليلة: الحسابان الصحيحان وأربعة حسابات أخرى
    const others = shuffle(DRILL_ACCOUNTS.filter((a) => a !== drill.debit && a !== drill.credit)).slice(0, 4);
    const options = shuffle([drill.debit, drill.credit, ...others]);
    const select = (id: string, label: string) => {
      const input = el('select', { id, required: true }, el('option', { value: '' }, 'اختر الحساب'));
      input.append(...options.map((o) => el('option', { value: o }, o)));
      return { input, field: el('div', { class: 'tool-field' }, el('label', { for: id }, label), input) };
    };
    const debit = select('je-debit', 'من ح/ (المدين)');
    const credit = select('je-credit', 'إلى ح/ (الدائن)');
    const feedback = el('div', { class: 'tool-feedback', 'aria-live': 'polite' });
    const check = el('button', { type: 'submit', class: 'btn btn-gold' }, 'تحقق');
    const skip = button('عملية أخرى', next, 'btn-ivory');

    const form = el(
      'form',
      {
        class: 'tool-form',
        onsubmit: (e: Event) => {
          e.preventDefault();
          const ok = debit.input.value === drill.debit && credit.input.value === drill.credit;
          const swapped = debit.input.value === drill.credit && credit.input.value === drill.debit;
          answered++;
          if (ok) {
            correct++;
            streak++;
          } else {
            streak = 0;
            queue.splice(Math.min(3, queue.length), 0, drill); // تعود العملية بعد قليل
          }
          debit.input.disabled = credit.input.disabled = true;
          check.remove();
          skip.className = 'btn btn-gold';
          feedback.className = `tool-feedback ${ok ? 'ok' : 'no'}`;
          feedback.replaceChildren(
            el('p', {}, el('strong', {}, ok ? 'إجابة صحيحة.' : swapped ? 'عكست الطرفين.' : 'إجابة غير صحيحة.'), ` ${drill.why}`),
            el(
              'div',
              { class: 'doc-entry' },
              el('p', { class: 'doc-entry-line' }, el('b', {}, amount), ` من ح/ ${drill.debit}`),
              el('p', { class: 'doc-entry-line credit' }, el('b', {}, amount), ` إلى ح/ ${drill.credit}`)
            )
          );
          showScore();
          skip.focus();
        },
      },
      el('p', { class: 'tool-question' }, `${drill.text.replace('{n}', amount)}.`),
      el('div', { class: 'tool-grid' }, debit.field, credit.field),
      el('div', { class: 'doc-actions' }, check, skip),
      feedback
    );
    stage.replaceChildren(form);
  };

  showScore();
  next();
});
