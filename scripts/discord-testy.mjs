// Přečte kanál #testy na třídním Discordu a vypíše testy, které v appce ještě nejsou.
// Spouští ho cloudová úloha: DISCORD_TOKEN=… node scripts/discord-testy.mjs
// Výstup: discord-testy.json (nové testy) a podklady z původních oznámení v .discord-podklady/<id>/.
// Bere jen zprávy od botů s kartou „… test z …“; zprávy spolužáků se nečtou dál ani neukládají.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const API = 'https://discord.com/api/v10';
const MONTHS = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];

const slug = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const prague = (date) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Prague', dateStyle: 'short', timeStyle: 'short' }).format(date);

/** „<t:1793868600:F>“ nebo „čtvrtek 5. listopadu 2026 9:50“ → { date: '2026-11-05', time: '09:50' } */
export function parseTermin(text) {
  const ts = text.match(/<t:(\d+)/);
  if (ts) {
    const [date, time] = prague(new Date(Number(ts[1]) * 1000)).split(' ');
    return { date, time };
  }
  const m = text.match(/(\d{1,2})\.\s*(\p{L}+)\s+(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/u);
  if (!m) return null;
  const month = MONTHS.indexOf(m[2].toLowerCase()) + 1;
  if (!month) return null;
  const pad = (n) => String(n).padStart(2, '0');
  return { date: `${m[3]}-${pad(month)}-${pad(m[1])}`, time: m[4] ? `${pad(m[4])}:${m[5]}` : null };
}

/** Zpráva bota → test, nebo null, když to není karta testu. */
export function parseMessage(msg) {
  if (!msg.author?.bot) return null;
  for (const e of msg.embeds ?? []) {
    const head = (e.title ?? '').match(/test\s+z\s+(.+)$/i);
    if (!head) continue;
    const subject = head[1].trim();
    const topic = (e.description ?? '').trim().split('\n')[0].replace(/\*/g, '').trim();
    const field = (name) => e.fields?.find((f) => f.name.toLowerCase().startsWith(name))?.value ?? '';
    const termin = parseTermin(field('termín'));
    if (!termin) continue;
    const link = field('původní').match(/discord\.com\/channels\/(\d+)\/(\d+)\/(\d+)/);
    return {
      id: slug(`${subject} ${topic} ${termin.date}`),
      subject,
      topic,
      ...termin,
      lesson: field('v rozvrhu') || null,
      original: link ? { channel: link[2], message: link[3] } : null,
    };
  }
  return null;
}

async function api(path) {
  const res = await fetch(API + path, { headers: { Authorization: `Bot ${process.env.DISCORD_TOKEN}` } });
  if (!res.ok) throw new Error(`Discord ${res.status} na ${path}`);
  return res.json();
}

async function findChannel() {
  if (process.env.DISCORD_CHANNEL) return process.env.DISCORD_CHANNEL;
  for (const g of await api('/users/@me/guilds')) {
    const ch = (await api(`/guilds/${g.id}/channels`)).find((c) => c.type === 0 && c.name === 'testy');
    if (ch) return ch.id;
  }
  throw new Error('Bot nevidí žádný kanál #testy');
}

async function main() {
  assert.ok(process.env.DISCORD_TOKEN, 'Chybí proměnná DISCORD_TOKEN');
  const known = readFileSync(new URL('../src/data/tests.ts', import.meta.url), 'utf8');
  const today = prague(new Date()).split(' ')[0];
  const messages = await api(`/channels/${await findChannel()}/messages?limit=50`);
  const found = new Map();
  const cards = messages.map(parseMessage).filter(Boolean);
  console.log(`Karet testů v posledních ${messages.length} zprávách: ${cards.length}`);
  for (const t of cards) {
    if (t.date >= today && !known.includes(`'${t.id}'`)) found.set(t.id, t);
  }
  for (const t of found.values()) {
    t.announcement = null;
    if (!t.original) continue;
    const orig = await api(`/channels/${t.original.channel}/messages/${t.original.message}`);
    const dir = `.discord-podklady/${t.id}`;
    mkdirSync(dir, { recursive: true });
    const files = [];
    for (const a of orig.attachments ?? []) {
      const name = a.filename.replace(/[^\w.\-]/g, '_');
      writeFileSync(`${dir}/${name}`, Buffer.from(await (await fetch(a.url)).arrayBuffer()));
      files.push(`${dir}/${name}`);
    }
    t.announcement = { text: orig.content, files };
  }
  writeFileSync('discord-testy.json', JSON.stringify([...found.values()], null, 2));
  console.log(found.size ? `Nové testy: ${[...found.keys()].join(', ')}` : 'Žádný nový test.');
}

function selfTest() {
  const card = (title, termin) => ({
    author: { bot: true },
    embeds: [{ title, description: 'DHCP', fields: [{ name: 'Termín', value: termin }, { name: 'V rozvrhu', value: '3. hodina · 09:50' }, { name: 'Původní oznámení', value: '[Oznámení 1](https://discord.com/channels/1/22/333)' }] }],
  });
  assert.deepEqual(parseTermin('čtvrtek 5. listopadu 2026 9:50'), { date: '2026-11-05', time: '09:50' });
  assert.deepEqual(parseTermin('<t:1793868600:F>'), { date: '2026-11-05', time: '09:50' });
  const t = parseMessage(card('📝 ZÍTRA • test z OPS', 'čtvrtek 5. listopadu 2026 9:50'));
  assert.equal(t.id, 'ops-dhcp-2026-11-05');
  assert.equal(t.subject, 'OPS');
  assert.deepEqual(t.original, { channel: '22', message: '333' });
  assert.equal(parseMessage({ author: { bot: false }, content: 'do zítra čj rozbory' }), null);
  assert.equal(parseMessage({ author: { bot: true }, embeds: [{ title: 'Něco jiného' }] }), null);
  console.log('discord-testy: samokontrola OK');
}

if (process.argv.includes('--selftest')) selfTest();
else await main();
