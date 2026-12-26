import { useEffect, type RefObject } from 'react';

/**
 * Keeps a popup above the on-screen keyboard. The keyboard only shrinks the visible part of the screen
 * (visualViewport), so anything fixed to the bottom stays where it is, behind the keyboard. Browsers
 * scroll a field into view after a tap, but not reliably when the popup itself puts the cursor there.
 *
 * Sets --keyboard and --visible-height on the popup, used by .folder-dialog in folder.css.
 * `screenRef` is an element that fills the screen (the backdrop), to measure against.
 */
export function useKeyboardSpace(popupRef: RefObject<HTMLElement | null>, screenRef: RefObject<HTMLElement | null>) {
  // Not a layout effect: that runs before React has filled the refs of the elements around the caller
  useEffect(() => {
    const popup = popupRef.current;
    const view = window.visualViewport;
    if (!popup || !view) return;

    let last = 0;
    const update = () => {
      const screen = screenRef.current?.getBoundingClientRect();
      if (!screen) return;
      // Zooming in with two fingers also shrinks the visible part. That is not a keyboard
      const hidden = view.scale > 1.01 ? 0 : Math.max(0, Math.round(screen.bottom - view.offsetTop - view.height));
      // Small differences come from the browser's own bars sliding away
      const keyboard = hidden > 80 ? hidden : 0;
      if (keyboard) {
        popup.style.setProperty('--keyboard', `${keyboard}px`);
        popup.style.setProperty('--visible-height', `${Math.round(view.height)}px`);
      } else {
        popup.style.removeProperty('--keyboard');
        popup.style.removeProperty('--visible-height');
      }
      const field = document.activeElement;
      if (keyboard > last && popup.contains(field)) field!.scrollIntoView({ block: 'nearest' });
      last = keyboard;
    };

    update();
    view.addEventListener('resize', update);
    view.addEventListener('scroll', update);
    return () => {
      view.removeEventListener('resize', update);
      view.removeEventListener('scroll', update);
    };
  }, [popupRef, screenRef]);
}
