/** Today in WIB as YYYY-MM-DD, whatever time zone the server uses. */
export function todayWib(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
}

/** A due date from the database (a date without a time) as YYYY-MM-DD. */
export const toDateText = (date: Date) => date.toISOString().slice(0, 10);
