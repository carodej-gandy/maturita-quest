export const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

export const pickOne = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export function shuffle<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
