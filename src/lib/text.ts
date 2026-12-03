/** Český tvar podle počtu: 1 otázka, 2–4 otázky, 0 a 5+ otázek. */
export const plural = (n: number, one: string, few: string, many: string) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
