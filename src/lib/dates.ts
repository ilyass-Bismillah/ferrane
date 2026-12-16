/** Days are YYYY-MM-DD and read as UTC, so a date never shifts with the time zone. */
const parse = (day: string) => new Date(`${day.slice(0, 10)}T00:00:00Z`);

export function addWorkingDays(day: string, amount: number): string {
  const date = parse(day);
  for (let left = amount; left > 0; ) {
    date.setUTCDate(date.getUTCDate() + 1);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) left--;
  }
  return date.toISOString().slice(0, 10);
}

const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const short = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export const formatDate = (iso: string) => long.format(parse(iso));
export const formatDay = (iso: string) => short.format(parse(iso)).replace(",", "");
export const formatWindow = ([from, to]: [string, string]) =>
  from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;
