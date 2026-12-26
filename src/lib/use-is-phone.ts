import { useSyncExternalStore } from 'react';

/** Same width as Tailwind's `max-sm:` */
const PHONE = '(max-width: 639px)';

function watchWidth(onChange: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** null on the server and during the first paint. */
export const useIsPhone = () => useSyncExternalStore<boolean | null>(watchWidth, () => window.matchMedia(PHONE).matches, () => null);
