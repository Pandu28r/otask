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

/** Next to the full date on the task page. Nothing for a done task. */
export function describeTimeLeft(dueDate: string, today: string, done: boolean): { late: boolean; text: string } | null {
  if (done) return null;
  const days = Math.round((Date.parse(dueDate) - Date.parse(today)) / DAY);
  if (days < 0) return { late: true, text: `Telat ${-days} hari` };
  return { late: false, text: days === 0 ? 'Hari ini' : `${days} hari lagi` };
}
