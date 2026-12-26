/** A moment as its date in WIB (YYYY-MM-DD), whatever time zone the server or browser uses. */
export function dateWib(moment: Date | string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date(moment));
}

export const todayWib = (now = new Date()) => dateWib(now);

/** A due date from the database (a date without a time) as YYYY-MM-DD. */
export const toDateText = (date: Date) => date.toISOString().slice(0, 10);
