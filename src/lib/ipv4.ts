import { pickOne, randInt } from './random';

export function parseIp(text: string): number | null {
  const parts = text.trim().split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) return null;
    value = value * 256 + Number(part);
  }
  return value;
}

export const formatIp = (value: number) => [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join('.');

export const maskFor = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);

export function analyze(ip: number, prefix: number) {
  const mask = maskFor(prefix);
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  // /31 a /32 nemají klasické použitelné hosty; generátor je nepoužívá.
  const hosts = prefix >= 31 ? 0 : 2 ** (32 - prefix) - 2;
  return { mask, network, broadcast, first: network + 1, last: broadcast - 1, hosts };
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export function randomTask(difficulty: Difficulty): { ip: number; prefix: number } {
  const prefix =
    difficulty === 'easy' ? pickOne([8, 16, 24]) : difficulty === 'medium' ? randInt(25, 30) : randInt(17, 23);
  const base = pickOne([
    () => [10, randInt(0, 255), randInt(0, 255), randInt(0, 255)],
    () => [172, randInt(16, 31), randInt(0, 255), randInt(0, 255)],
    () => [192, 168, randInt(0, 255), randInt(0, 255)],
  ])();
  let ip = parseIp(base.join('.'))!;
  const { network, broadcast } = analyze(ip, prefix);
  // Zadání má být adresa hosta, ne sítě ani broadcastu.
  if (ip === network) ip += 1;
  if (ip === broadcast) ip -= 1;
  return { ip, prefix };
}

export function explain(ip: number, prefix: number): string[] {
  const r = analyze(ip, prefix);
  const hostBits = 32 - prefix;
  const steps = [`Prefix /${prefix} → maska **${formatIp(r.mask)}**, na hosty zbývá 32 − ${prefix} = **${hostBits} bitů**.`];
  if (prefix % 8 === 0) {
    steps.push(`Hranice je přesně na oktetu: prvních ${prefix / 8} oktetů je síť, zbytek jsou hosté.`);
  } else {
    const index = Math.floor(prefix / 8);
    const maskOctet = (r.mask >>> (24 - index * 8)) & 255;
    const ipOctet = (ip >>> (24 - index * 8)) & 255;
    const netOctet = (r.network >>> (24 - index * 8)) & 255;
    const block = 256 - maskOctet;
    steps.push(`Zajímavý je ${index + 1}. oktet: velikost bloku = 256 − ${maskOctet} = **${block}**.`);
    steps.push(`Bloky začínají na násobcích ${block}. Číslo ${ipOctet} spadá do bloku **${netOctet}–${netOctet + block - 1}**.`);
  }
  steps.push(`Adresa sítě (hostovské bity samé 0): **${formatIp(r.network)}**.`);
  steps.push(`Broadcast (hostovské bity samé 1): **${formatIp(r.broadcast)}**.`);
  steps.push(`Hosté od **${formatIp(r.first)}** do **${formatIp(r.last)}**.`);
  steps.push(`Počet použitelných hostů: 2^${hostBits} − 2 = **${r.hosts}**.`);
  return steps;
}

export interface NumberTask {
  value: number;
  from: 2 | 10 | 16;
  to: 2 | 10 | 16;
}

export const BASE_NAMES: Record<number, string> = { 2: 'dvojkové', 10: 'desítkové', 16: 'šestnáctkové' };

export function randomNumberTask(): NumberTask {
  const from = pickOne([2, 10, 16] as const);
  const to = pickOne(([2, 10, 16] as const).filter((b) => b !== from));
  return { value: randInt(5, 255), from, to };
}

export const inBase = (value: number, base: number) => value.toString(base).toUpperCase();

/** Přijme i předpony 0b/0x, mezery a úvodní nuly. */
export function matchesNumber(answer: string, value: number, base: number): boolean {
  let text = answer.trim().replace(/\s+/g, '').toLowerCase();
  if (base === 16) text = text.replace(/^0x/, '').replace(/h$/, '');
  if (base === 2) text = text.replace(/^0b/, '');
  const digits = base === 2 ? /^[01]+$/ : base === 16 ? /^[0-9a-f]+$/ : /^\d+$/;
  return digits.test(text) && parseInt(text, base) === value;
}

export function explainNumber({ value, from, to }: NumberTask): string[] {
  const weights = [128, 64, 32, 16, 8, 4, 2, 1].filter((w) => value & w);
  const steps = [`${inBase(value, from)} (${BASE_NAMES[from]}) = **${value}** desítkově.`];
  if (from === 2 || to === 2) steps.push(`Váhy bitů: ${value} = ${weights.join(' + ')}.`);
  if (from === 16 || to === 16) {
    const hi = Math.floor(value / 16);
    const lo = value % 16;
    steps.push(`Hex po čtveřicích bitů: ${hi.toString(16).toUpperCase()}·16 + ${lo.toString(16).toUpperCase()} = ${hi * 16} + ${lo}.`);
  }
  steps.push(`Výsledek v ${BASE_NAMES[to]} soustavě: **${inBase(value, to)}**.`);
  return steps;
}
