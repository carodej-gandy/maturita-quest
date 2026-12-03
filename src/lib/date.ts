// Dny držíme jako 'YYYY-MM-DD' v místním čase; počítáme přes UTC, ať nás nerozhodí letní čas.
const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function utc(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  return new Date(utc(key) + n * 86_400_000).toISOString().slice(0, 10);
}

/** Kolik dní uběhlo od `from` do `to`. */
export function diffDays(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

/** 0 = neděle … 6 = sobota */
export function weekday(key: string): number {
  return new Date(utc(key)).getUTCDay();
}

export function formatLong(key: string): string {
  return new Date(utc(key)).toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}
