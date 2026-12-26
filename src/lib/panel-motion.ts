/**
 * Masuk and Daftar on one folder: the panel grows or shrinks, the parts both forms share
 * slide to their new place, and the rest fades in. It starts gently, because a large panel that jumps off looks abrupt.
 *
 * Every part that moves has a data-move="<name>", the same name in both forms.
 * takePanelPhoto() runs while the old form is still on the page, playPanel() once the new one is.
 */
export type PanelPhoto = { height: number; parts: Map<string, number> };

const TIMING = { duration: 320, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' };

const partsOf = (panel: HTMLElement) => [...panel.querySelectorAll<HTMLElement>('[data-move]')];
const topIn = (panel: HTMLElement, el: HTMLElement) => el.getBoundingClientRect().top - panel.getBoundingClientRect().top;

export function takePanelPhoto(panel: HTMLElement): PanelPhoto {
  return { height: panel.offsetHeight, parts: new Map(partsOf(panel).map((el) => [el.dataset.move!, topIn(panel, el)])) };
}

export function playPanel(panel: HTMLElement, before: PanelPhoto) {
  // A second click mid-way starts from the height in the photo, not from the old animation
  panel.getAnimations().forEach((animation) => animation.cancel());
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const height = panel.offsetHeight;
  const moves = partsOf(panel).map((el) => ({ el, from: before.parts.get(el.dataset.move!), to: topIn(panel, el) }));
  if (before.height !== height) {
    panel.animate([{ height: `${before.height}px`, overflow: 'clip' }, { height: `${height}px`, overflow: 'clip' }], TIMING);
  }
  for (const { el, from, to } of moves) {
    // New parts wait until the others have cleared their place
    if (from === undefined) el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }], TIMING);
    else if (from !== to) el.animate([{ transform: `translateY(${from - to}px)` }, { transform: 'none' }], TIMING);
  }
}
