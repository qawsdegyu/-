import { el } from './dom';

/** يحوّل الأسئلة المكتوبة في الصفحة إلى أسئلة تفاعلية، والصفحة تبقى مقروءة بدونه */
const items = [...document.querySelectorAll<HTMLElement>('.mcq')];
if (items.length) {
  let done = 0;
  let correct = 0;
  const bar = document.querySelector('.mcq-bar');
  const show = () => {
    if (bar) bar.textContent = `أجبت ${done} من ${items.length}، والصحيح ${correct} (${Math.round((correct / done) * 100)}%).`;
  };

  for (const item of items) {
    const answer = Number(item.dataset.answer);
    const options = [...item.querySelectorAll<HTMLElement>('.mcq-options > li')];
    const buttons = options.map((li, i) => {
      const b = el('button', { type: 'button' });
      b.append(...li.childNodes);
      b.addEventListener('click', () => {
        buttons.forEach((x) => (x.disabled = true));
        options[answer].classList.add('right');
        if (i === answer) correct++;
        else li.classList.add('wrong');
        done++;
        item.querySelector('details')!.open = true;
        show();
      });
      li.append(b);
      return b;
    });
  }
}
