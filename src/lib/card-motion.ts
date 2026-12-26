/**
 * Card move for the Otask board. No library: it measures cards before and after
 * a status change and plays the difference with the Web Animations API.
 *
 * Markup it needs, all inside `root` (position: relative):
 *   data-card="<task id>"   on every task card, with position: relative
 *   data-col="<status>"     on every folder body (laptop)
 *   data-tab="<status>"     on every status tab (phone)
 *   data-mark               on the small color square of a closed tab (phone)
 *
 * In React: call takePhoto() right before the state change,
 * then playMove() in useLayoutEffect after it.
 */
export type CardPhoto = {
  cards: Map<string, DOMRect>;
  cols: Map<string, number>;
  ghost: HTMLElement | null;
};

const MS = 280;
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const INK = '#1C1C1A';

export function takePhoto(root: HTMLElement, id: string): CardPhoto {
  const cards = new Map<string, DOMRect>();
  const cols = new Map<string, number>();
  root.querySelectorAll<HTMLElement>('[data-card]').forEach((el) => cards.set(el.dataset.card!, el.getBoundingClientRect()));
  root.querySelectorAll<HTMLElement>('[data-col]').forEach((el) => cols.set(el.dataset.col!, el.offsetHeight));
  const el = root.querySelector<HTMLElement>(`[data-card="${id}"]`);
  return { cards, cols, ghost: el ? (el.cloneNode(true) as HTMLElement) : null };
}

export function playMove(root: HTMLElement, before: CardPhoto, id: string, from: string, to: string): void {
  const moved = root.querySelector<HTMLElement>(`[data-card="${id}"]`);
  // Keyboard users keep their place: focus follows the card.
  moved?.querySelector('button')?.focus({ preventScroll: true });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = [...root.querySelectorAll<HTMLElement>('[data-card]')];
  const cols = [...root.querySelectorAll<HTMLElement>('[data-col]')];
  // A second click mid-flight starts from where the cards are now.
  [...cards, ...cols].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));

  const box = root.getBoundingClientRect();
  const zoom = box.width / root.offsetWidth || 1;
  const after = new Map(cards.map((el) => [el.dataset.card!, el.getBoundingClientRect()] as const));
  const heights = new Map(cols.map((el) => [el.dataset.col!, el.offsetHeight] as const));

  for (const el of cards) {
    const a = before.cards.get(el.dataset.card!);
    const b = after.get(el.dataset.card!)!;
    if (!a) continue;
    const dx = (a.left - b.left) / zoom;
    const dy = (a.top - b.top) / zoom;
    if (!dx && !dy) continue;
    const flying = el === moved;
    el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px)`, zIndex: flying ? 5 : 0, outline: `2px solid ${flying ? INK : 'transparent'}` },
        { zIndex: flying ? 5 : 0, outline: `2px solid ${flying ? INK : 'transparent'}`, offset: 0.7 },
        { transform: 'none', zIndex: flying ? 5 : 0, outline: '2px solid transparent' },
      ],
      { duration: MS, easing: EASE },
    );
  }
  for (const el of cols) {
    const a = before.cols.get(el.dataset.col!);
    const b = heights.get(el.dataset.col!)!;
    if (a !== undefined && a !== b) el.animate([{ height: `${a}px` }, { height: `${b}px` }], { duration: MS, easing: EASE });
  }

  // Phone: the other column is closed, so the card is filed into its tab, or comes back out of it.
  const was = before.cards.get(id);
  const now = after.get(id);
  if (!!was === !!now) return;
  const tab = root.querySelector<HTMLElement>(`[data-tab="${was ? to : from}"]`);
  const source = was ? before.ghost : moved;
  if (!tab || !source) return;
  const card = (was ?? now)!;
  const mark = tab.querySelector<HTMLElement>('[data-mark]');
  const t = (mark ?? tab).getBoundingClientRect();
  const ghost = was ? source : (source.cloneNode(true) as HTMLElement);
  ghost.removeAttribute('data-card');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  Object.assign(ghost.style, {
    position: 'absolute', zIndex: '6', margin: '0', boxSizing: 'border-box', pointerEvents: 'none', transformOrigin: '0 0', outline: `2px solid ${INK}`,
    left: `${(card.left - box.left) / zoom}px`, top: `${(card.top - box.top) / zoom}px`, width: `${card.width / zoom}px`, height: `${card.height / zoom}px`,
  });
  root.appendChild(ghost);
  const size = Math.max(t.width / card.width, 0.04);
  const small = `translate(${(t.left + t.width / 2 - card.left) / zoom - (card.width * size) / zoom / 2}px, ${(t.top + t.height / 2 - card.top) / zoom - (card.height * size) / zoom / 2}px) scale(${size})`;
  const frames: Keyframe[] = [
    { transform: 'none', opacity: 1 },
    { transform: small, opacity: 1, offset: 0.92 },
    { transform: small, opacity: 0 },
  ];
  if (!was) moved!.animate([{ opacity: 0 }, { opacity: 0 }], { duration: MS });
  const flight = ghost.animate(was ? frames : [{ transform: small, opacity: 1 }, { transform: 'none', opacity: 1 }], { duration: MS, easing: was ? 'cubic-bezier(0.5, 0, 0.3, 1)' : EASE });
  flight.onfinish = flight.oncancel = () => ghost.remove();
  // The tab answers when the card lands.
  if (was) mark?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 220, delay: MS - 60, easing: 'ease-out' });
}
