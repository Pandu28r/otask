/** Today in WIB as YYYY-MM-DD, whatever time zone the server uses. */
export function todayWib(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
}
