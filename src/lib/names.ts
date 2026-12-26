export const firstName = (name: string) => name.trim().split(/\s+/)[0];

/** "Budi", "Budi dan Citra", "Budi, Citra, dan Dewi", "Budi, Citra, dan 4 lainnya" */
export function listNames(names: string[]) {
  const shown = names.length > 3 ? [...names.slice(0, 2), `${names.length - 2} lainnya`] : names;
  if (shown.length < 3) return shown.join(' dan ');
  return `${shown.slice(0, -1).join(', ')}, dan ${shown.at(-1)}`;
}
