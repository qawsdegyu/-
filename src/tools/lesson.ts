import { readProgress, saveProgress } from '../progress';

/** يتذكر آخر درس فتحه الطالب، ويُظهر زر «أنهيت الدرس» وعلامات الدروس المنتهية */
const box = document.querySelector<HTMLElement>('.lesson-done');
const slug = box?.dataset.lesson;
if (box && slug) {
  const button = box.querySelector('button')!;
  const note = box.querySelector('p')!;
  const start = note.textContent;
  const paint = () => {
    const { done } = readProgress();
    const isDone = done.includes(slug);
    button.textContent = isDone ? 'تراجع' : 'نعم، أنهيته';
    button.className = isDone ? 'btn btn-ivory' : 'btn btn-emerald';
    note.textContent = isDone ? '✓ أنهيت هذا الدرس. انتقل إلى الدرس التالي.' : start;
    box.classList.toggle('is-done', isDone);
    document
      .querySelectorAll<HTMLElement>('.lesson-unit a[data-slug]')
      .forEach((a) => a.classList.toggle('is-done', done.includes(a.dataset.slug!)));
  };
  button.addEventListener('click', () => {
    const p = readProgress();
    saveProgress({ ...p, done: p.done.includes(slug) ? p.done.filter((x) => x !== slug) : [...p.done, slug] });
    paint();
  });
  saveProgress({ ...readProgress(), last: slug });
  box.hidden = false;
  paint();
}

/**
 * يُحمّل مشغل يوتيوب تحت الغلاف بعد اكتمال الصفحة، ثم يُزال الغلاف.
 * إذا سبق الطالب وضغط على الغلاف فالفيديو يعمل داخله، فيُترك كما هو.
 */
const cover = document.querySelector<HTMLIFrameElement>('.doc-video iframe[srcdoc]');
if (cover) {
  const untouched = () => !!cover.contentDocument && document.activeElement !== cover;
  const load = () =>
    setTimeout(() => {
      if (!untouched()) return;
      const player = cover.cloneNode() as HTMLIFrameElement;
      player.removeAttribute('srcdoc');
      player.addEventListener('load', () => (untouched() ? cover : player).remove());
      cover.before(player);
    }, 4000);
  if (document.readyState === 'complete') load();
  else addEventListener('load', load);
}
