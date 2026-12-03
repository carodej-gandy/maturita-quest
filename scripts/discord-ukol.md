# Cloudová úloha: nové testy z Discordu

Jsi v repozitáři Maturita Quest (offline appka na učení, React + TypeScript). Appka má sekci **Testy**; spolužáci i já si ji načítají z GitHub Pages, které se nasadí po pushi do `main`.

## Postup

1. `npm ci` (s `ELECTRON_SKIP_BINARY_DOWNLOAD=1`), pak `NODE_USE_ENV_PROXY=1 node scripts/discord-testy.mjs` (v cloudu jde síť přes proxy). Potřebuje proměnnou `DISCORD_TOKEN`; když chybí nebo Discord vrátí chybu, skonči a napiš proč.
2. Přečti `discord-testy.json`. Prázdné pole = žádný nový test → skonči bez commitu.
3. Pro každý nový test vytvoř `src/data/test-<id>.ts`:
   - Vzor: `src/data/test-das.ts` (helpery `topic`, `mc`, `tf` z `./make`). `subject: 'pov'` pro odborné IT předměty (OPS, PSI, WEB, DAS → `'das'` u sítí), `group: 'Test <předmět> · <téma>'`, id témat `t<id>-01`, `t<id>-02`…
   - **Podklady:** soubory v `announcement.files` (docx/pdf/txt/obrázky) a `announcement.text`. Učivo stav **hlavně z nich**; co v podkladech není, doplň jen základní a ověřitelné věci. Nic si nevymýšlej.
   - 2–5 témat podle rozsahu podkladů, styl „na trojku“: krátký `tldr`, `analogy`, ≥4 `steps`, 3–5 `points`, `practice`, `trap`, ≥3 `glossary`, ≥5 `pairs` (unikátní strany), osnova ≥5, ≥6 otázek (mc má 4 možnosti, správná první).
4. Do `src/data/tests.ts` přidej import a záznam **nahoru** do `SCHOOL_TESTS`: `{ id: '<id>', title: '<předmět> – <téma>', date: '<date>', note: '<lesson nebo prázdné>', topics: … }`.
5. Smaž testy, jejichž `date` je starší než včera (soubor i záznam v `tests.ts`). Test `das` (date null) nikdy nemaž.
6. `npm test` a `npm run build` musí projít; jinak oprav a zkus znovu.
7. Commit (např. „Test z OPS: DHCP (5. 11.)“) a `git push origin main`. Když push do `main` nejde, pushni větev a napiš to.

## Soukromí

- `discord-testy.json` a `.discord-podklady/` necommituj (jsou v `.gitignore`).
- Do appky nedávej jména spolužáků, citace ze zpráv ani odkazy na Discord – jen učivo.
- Token nikde nevypisuj.
