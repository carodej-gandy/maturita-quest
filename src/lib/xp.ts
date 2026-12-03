/** Celkové XP potřebné k dosažení levelu. */
export const xpForLevel = (level: number) => 25 * (level - 1) ** 2 + 75 * (level - 1);

export function levelFor(xp: number): number {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  return level;
}

export function multiplierFor(combo: number): number {
  if (combo >= 10) return 5;
  if (combo >= 7) return 3;
  if (combo >= 5) return 2;
  if (combo >= 3) return 1.5;
  return 1;
}

export const TITLES: [number, string][] = [
  [1, 'Chronický prokrastinátor'],
  [3, 'Student na poslední chvíli'],
  [5, 'Googlící učeň'],
  [7, 'Lovec bodů'],
  [10, 'Kabelový mág'],
  [13, 'Pán subnetů'],
  [16, 'SQL šaman'],
  [20, 'Kafkův osobní tlumočník'],
  [25, 'Přeživší potítka'],
  [30, 'Root přístup k maturitě'],
  [35, 'Přetaktovaný mozek'],
  [40, 'Terminátor didakťáku'],
  [45, 'Noční můra komise'],
  [50, 'Maturitní Boss'],
];

export function titleFor(level: number): string {
  let title = TITLES[0][1];
  for (const [from, name] of TITLES) if (level >= from) title = name;
  return title;
}
