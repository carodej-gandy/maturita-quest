# Maturita Quest 2027

Offline desktopová appka na jarní maturitu 2027 (obor IT), stavěná pro mozek s ADHD.

## Instalace

1. Potřebuješ [Node.js](https://nodejs.org) 22.12 nebo novější.
2. Dvakrát klikni na **`instalace_na_plochu.bat`**. Stáhne knihovny, sestaví appku a vytvoří na ploše zástupce **Maturita Quest 2027**.
3. Spouštěj už jen zástupcem. Internet potřebuješ jen při instalaci.

Když složku přesuneš, spusť `.bat` znovu (zástupce ukazuje na tohle umístění). Na hlavní panel připínej zástupce z plochy, ne běžící okno – jinak by se připnul jen holý Electron.

## Nejdřív se učíš, pak teprve zkoušíš

**Pětiminutovka** i **Dnešní mise** vezmou jedno malé téma, které ještě neumíš:

1. **Výklad od nuly** – o co jde, přirovnání ze života, krok za krokem (u knih celý příběh a otázky komise). Čteš v klidu.
2. Tlačítko **„Rozumím, jdu na otázky“** → 3–5 otázek jen k tomuhle tématu. Špatné se vrací, dokud je nedáš.
3. Téma je **Naučené**.

U každé otázky je **„Nevím – ukaž vysvětlení“** (klávesa `N`). Mixy ve hrách (bleskovka, spojovačka, kartičky, potítko) berou **jen naučená témata**; bleskovka se otevře po 3 naučených. Kartičky a potítko si u konkrétního tématu můžeš spustit i dřív, když si ho sám vybereš.

## Ovládání

| Klávesa | Co dělá |
| --- | --- |
| `Enter` | spustit / pokračovat (ve výkladu nejdřív roluje dolů) |
| `1`–`4` | odpověď v kvízu |
| `N` | nevím – ukaž vysvětlení |
| `Mezerník` | otočit kartu |
| `→` / `←` | umím / ještě neumím, listování kartami |
| `1`–`5`, `6`–`0` | levý / pravý sloupec ve Spojovačce |
| `5` (na domovské obrazovce) | sprint „Jen 5 minut“ |
| `Esc` dvakrát | odejít z mise nebo hry |
| `M` | ztlumit zvuk |
| `Ctrl+S` | uložit v editoru |
| `Ctrl` `+` / `−` / `0`, `F11` | zvětšit, zmenšit, původní velikost, celá obrazovka |

## Co je uvnitř

- **Dnešní mise**: Po ČJL, Út DAS, St POV, Čt ČJL, So DAS, Ne POV, v pátek ČJL a jen **každý druhý pátek angličtina**. V Pětiminutovce je angličtina každá desátá. Nejdřív nové látky v pořadí školních okruhů, po naučení všeho opakuje to nejslabší.
- **Učivo**: všech **75 děl ze školního seznamu četby** (knihovna SPŠ, `src/data/cetba.ts`) zpracovaných podle šablony k četbě + literární teorie, **všech 26 okruhů POV a 25 okruhů datových sítí** (SPŠ Ústí nad Labem, 4IT) a angličtina.
- **Test z DAS (1–20)**: prvních 20 maturitních otázek z datových sítí (seznam 4IT), každá s krátkým výkladem „na trojku“, kvízem a kartičkami + zkušební test z 20 náhodných otázek. Data v `src/data/test-das.ts`.
- **Moje maturita**: výběr 20 knih podle pravidel školy (appka hlídá minima v oddílech, formy i max. 2 díla od autora) a maturitní práce (obecný projekt, nebo 3D animace/film) s úkoly po měsících říjen–únor. Při prvním spuštění se ukáže sama.
- **Minihry**: Tinder třídička, 60s speedrun, spojovačka, IT & sítě lab, potítko.
- **Odměny**: XP, levely, kombo, série se zmrazením, Brain Coiny, témata, achievementy.
- **Tracker maturitní práce** a **editor učiva** s exportem a importem JSON.

## Kde jsou uložená data

`%APPDATA%\Maturita Quest 2027\`

- `progress.json` – XP, série, statistiky, naučená témata (předchozí verze v `progress.json.bak`)
- `content.json` – tvoje úpravy z editoru

V appce: **Odznaky a staty → Otevřít složku s uloženými daty**. Záloha = zkopírovat tyhle dva soubory. Obnova = appku zavřít, soubory vrátit a spustit.

## Úpravy učiva

Nejjednodušší je záložka **Editor učiva** (upravíš i přirovnání, postup, příběh, slovníček a otázky komise). Přes **Export JSON** dostaneš všechno učivo do jednoho souboru, upravíš ho a nahraješ přes **Import JSON**. Ukládají se jen témata, která se liší od vestavěných; tlačítko **Obnovit originál** úpravu zahodí.

Vestavěné texty jsou v `src/data/*.ts`.

## Vývoj

```
npm run dev      # rozhraní v prohlížeči (postup jen do localStorage)
npm test         # kontrola dat a herní logiky
npm run build    # typová kontrola + produkční build
npm start        # spustit sestavenou appku v Electronu
```

## Z čeho učivo vychází

- Okruhy POV a DAS: [spsul.cz – MZ Stříbrníky](https://www.spsul.cz/maturitni-zkousky/mz-stribrniky/), školní rok **2025/26**. Názvy a pořadí jsou v `src/data/okruhy.ts` – když škola vydá nový seznam, uprav ho tam.
- Sítě, operační systémy, databáze: [docs.spsul.cz](https://docs.spsul.cz/docs/category/das) (vypadá to na studentské zápisky).
- Knihy: seznam z [knihovna.ladislavpokorny.cz/maturita](https://knihovna.ladislavpokorny.cz/maturita); rozbory podle šablony ŠABLONA KE ZPRACOVÁNÍ ČETBY, fakta u méně známých děl porovnaná s [rozbor-dila.cz](https://rozbor-dila.cz/) a českou Wikipedií.
- Co v těchto zdrojích není (např. Wi-Fi, WAN, historie Ethernetu, tiskárny, autorské právo, OOP, součástky), je napsané ze všeobecných znalostí. Hlavní údaje (čísla, standardy, zákon) byly v listopadu 2026 porovnány s veřejnými zdroji: Wikipedie, dokumentace PostgreSQL a MariaDB, Cisco, autorský zákon na [zakonyprolidi.cz](https://www.zakonyprolidi.cz/cs/2000-121).

## Aktualizace (GitHub Pages)

- Appka (tvoje i spolužáků) si při spuštění načte nejnovější verzi z **https://carodej-gandy.github.io/maturita-quest/** a uloží si ji. Bez internetu běží poslední uložená verze.
- Nový test nebo oprava: uprav `src/data/…` a spusť **`aktualizovat_spoluzakum.bat`** (testy, build, commit, push). GitHub Actions appku za 1–2 minuty nasadí.
- Postup, knihy a projekt každého zůstávají jen v jeho počítači (`%APPDATA%\Maturita Quest 2027\`), na web se nic neposílá.
- Místní build bez webu: spusť appku s proměnnou `MQ_LOCAL=1`.

## Verze pro spolužáky

Přenosná složka bez instalace: zkopíruj `node_modules\electron\dist` jako novou složku, přejmenuj `electron.exe` na `Maturita Quest 2027.exe`, smaž `resources\default_app.asar` a do `resources\app` dej `dist`, `dist-electron`, `assets` a `package.json` s `"main": "dist-electron/main.cjs"` a `"remoteUrl"`. Zabalit do ZIPu a poslat, aktualizace pak chodí samy. Bez uloženého postupu se appka při startu zeptá na knížky a projekt.

## Než půjdeš k maturitě

Zkontroluj si učivo proti poznámkám z hodin, hlavně formulace, které po tobě bude chtít komise. Aktuální jména politiků v angličtině si před zkouškou ověř.
