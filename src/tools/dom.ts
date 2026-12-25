type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown>;

/** ينشئ عنصراً: الدوال التي تبدأ بـ on تصبح مستمعات، والباقي خصائص HTML */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value as EventListener);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : String(child));
  }
  return node;
}

export const button = (label: string, onclick: () => void, look = 'btn-gold') =>
  el('button', { type: 'button', class: `btn ${look}`, onclick }, label);

/** يضع الأداة مكان النص البديل، ولا يفعل شيئاً إذا لم تكن الصفحة صفحتها */
export function mount(id: string, build: (root: HTMLElement) => void) {
  const root = document.getElementById(id);
  if (!root) return;
  root.replaceChildren();
  root.classList.add('ready');
  build(root);
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
