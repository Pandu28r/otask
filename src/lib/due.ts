const DAY = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "2026-12-30" becomes "30 Des", or "30 Des 2026" with the year. */
export function formatDate(date: string, withYear = false) {
  const [year, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}${withYear ? ` ${year}` : ''}`;
}

/** Both dates are YYYY-MM-DD in WIB. A done task is never late. */
export function describeDue(dueDate: string, today: string, done: boolean): { tone: 'late' | 'today' | 'normal'; text: string } {
  const days = Math.round((Date.parse(dueDate) - Date.parse(today)) / DAY);
  // Far away dates need the year to be clear
  const date = formatDate(dueDate, Math.abs(days) > 180);
  if (!done && days < 0) return { tone: 'late', text: `Telat ${-days} hari, ${date}` };
  if (!done && days === 0) return { tone: 'today', text: 'Hari ini' };
  return { tone: 'normal', text: date };
}
