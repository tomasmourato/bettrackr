// A hora do relógio de quem está a usar a app, no formato em que as apostas são
// guardadas ("2026-07-01 00:30"). O toISOString() dá UTC: no verão, em
// Portugal, uma aposta registada à meia-noite e meia ficava no dia anterior.

const pad = (value: number) => String(value).padStart(2, "0");

export function localDay(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function localMinute(now = new Date()): string {
  return `${localDay(now)} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}
