// Date helpers shared by the browser and the server. Dates are plain YYYY-MM-DD strings.

/** Local date as YYYY-MM-DD (the learner's own day, not UTC). */
export function localDate(d = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + days));
}
