/** Phones and tablets, where putting the cursor in a field also opens the keyboard over the page. */
export const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

/** Takes the user to a field that needs attention. On touch it only scrolls there; the keyboard waits for a tap. */
export function goToField(field: HTMLElement | null | undefined) {
  if (isTouch()) field?.scrollIntoView({ block: 'center' });
  else field?.focus();
}
