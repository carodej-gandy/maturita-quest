// Doplňky podle DAS-vypracovane-otazky.docx (vypracované otázky od spolužáků) – body, které v lekcích chyběly.
// Připojují se až za test-das-more.ts, ať otázky nezmění svá id.
import type { More } from './test-das-more';
import { mc, tf } from './make';

export const DOC: Record<number, More> = {
  1: {
    steps: [
      '**Pravidla komunikace** (jako u lidí): identifikace (kdo komu – IP/MAC), společný jazyk, rychlost a časování, potvrzení o doručení.',
      '**Další milníky:** rádio (Marconi, konec 19. st.), systém **SAGE** (50. léta, propojení radarů) – jeden z prvních pokusů o počítačovou síť. ARPANET byl **decentralizovaný**, aby přežil výpadek části sítě.',
      '**WWW:** Tim Berners-Lee ho **navrhl v roce 1989** v CERNu, **veřejně spuštěn byl 1991**. Obě data jsou správně, záleží, na co se ptají.',
      'Ke konvergenci patří i **IoT** – žárovky, senzory a kamery ve stejné IP síti.',
    ],
    glossary: [['IoT', 'internet věcí – běžné předměty připojené do sítě'], ['SAGE', 'vojenská síť radarů z 50. let']],
    questions: [
      mc('Ve kterém roce Tim Berners-Lee navrhl WWW?', ['1989', '1969', '1983', '2001'], 'Návrh 1989, veřejně 1991.'),
      mc('Proč byl ARPANET navržený bez jednoho centra?', ['Aby přežil výpadek části sítě', 'Aby byl levnější', 'Kvůli Wi-Fi', 'Aby šel snadno vypnout'], 'Decentralizace – data si najdou jinou cestu.'),
    ],
  },
  2: {
    steps: [
      '**Podle způsobu komunikace:** **spojové** (nejdřív se sestaví cesta, jako starý telefon přes ústřednu) × **nespojové / paketové** (data se rozsekají na pakety a každý může jít jinudy – internet).',
      '**SAN** (Storage Area Network) = síť pro disková pole a servery. **VPN** = šifrovaný tunel přes veřejnou síť, který se tváří jako privátní kabel.',
      '**Kruh** při přerušení spadne, pokud nemá druhý záložní kruh (**FDDI**). **Mesh** se používá na páteřních linkách internetu.',
      '**NOS** běží na síťových prvcích (**Cisco IOS**, MikroTik **RouterOS**, **pfSense**) i na serverech (**Windows Server** s Active Directory, **Linux**).',
    ],
    glossary: [['spojová síť', 'nejdřív se sestaví cesta, pak se mluví'], ['paketová síť', 'data jdou po paketech, každý může jinudy'], ['SAN', 'síť pro datová úložiště']],
    questions: [
      mc('Jaká je síť, kde se nejdřív sestaví cesta (jako u starého telefonu)?', ['Spojová', 'Paketová', 'Bezdrátová', 'Peer-to-peer'], 'Internet je naopak paketový (nespojový).'),
      mc('Co je SAN?', ['Síť pro disková pole a servery', 'Síť kolem člověka', 'Městská síť', 'Typ topologie'], 'Storage Area Network.'),
      tf('V paketové síti může každý paket jít jinou cestou.', true, 'Routery je směrují samostatně.'),
    ],
  },
  3: {
    steps: [
      '**Gateway (brána)** propojuje zcela odlišné sítě nebo systémy a překládá mezi nimi.',
      '**Co protokol určuje:** jak se pozdravit (handshake), formát zprávy, co dělat při chybě (TCP pošle znovu, UDP ne), jak spojení ukončit.',
      'Optika: **single-mode** = laser, tenké jádro, velké vzdálenosti; **multi-mode** = LED/laser, tlustší jádro, budovy.',
    ],
    glossary: [['gateway', 'brána mezi odlišnými sítěmi']],
    questions: [
      mc('Co dělá gateway (brána)?', ['Propojuje odlišné sítě a překládá mezi nimi', 'Zesiluje signál', 'Kopíruje bity na všechny porty', 'Jen vede signál'], 'Často je to funkce routeru.'),
      tf('Protokol určuje i to, jak se spojení korektně ukončí.', true, 'Začátek, formát, chyby, konec.'),
    ],
  },
  4: {
    steps: [
      '**Proč modely vznikly:** v 70. letech měl každý výrobce (IBM, HP, Apple) svá pravidla a zařízení si nerozuměla.',
      '**TCP/IP vznikl dřív** (pro ARPANET), OSI později jako „dokonalý“ standard – v praxi se neujal, ale učí se na něm.',
      '**Rodina protokolů** spolupracuje; nemíchá se s jinou rodinou (např. starý AppleTalk).',
    ],
    glossary: [['protocol suite', 'rodina spolupracujících protokolů']],
    questions: [
      mc('Který model vznikl dřív?', ['TCP/IP', 'ISO/OSI', 'Oba současně', 'Žádný'], 'TCP/IP vznikl pro ARPANET, OSI později.'),
    ],
  },
  5: {
    steps: [
      '**Linková vrstva – eso v rukávu:** podvrstvy **LLC** (logické řízení) a **MAC** (přístup k médiu); metody **CSMA/CD** (kabel) a **CSMA/CA** (Wi-Fi).',
      '**Relační vrstva** udržuje sezení (třeba přihlášení do banky) a po krátkém výpadku ho zkusí obnovit.',
      '**Prezentační vrstva** kóduje znaky (**ASCII, UTF-8**), formáty (JPEG, MP4), komprimuje (ZIP) a šifruje (**SSL/TLS**).',
    ],
    glossary: [['UTF-8', 'kódování znaků (i s diakritikou)']],
    questions: [
      mc('Která vrstva kóduje znaky (ASCII, UTF-8)?', ['Prezentační', 'Relační', 'Síťová', 'Fyzická'], 'Prezentační = „překladatel“ dat.'),
    ],
  },
  6: {
    steps: [
      '**Symetrický signál** (kroucená dvojlinka): data jdou po dvou drátech zrcadlově, vnější rušení se tím vyruší. **Asymetrický** (koaxiál): jeden drát uprostřed, kolem stínění (zem).',
      '**Baseband (základní pásmo):** celý kabel nese jeden digitální signál (Ethernet). **Broadband (přeložené pásmo):** signál na nosné frekvenci, víc kanálů naráz (Wi-Fi, kabelová TV).',
      '**Strukturovaná kabeláž:** PC → patch kabel → zásuvka → horizontální kabel → **patch panel** v serverovně → patch kabel → switch.',
      '**Čtení názvu:** **1000BASE-T** = 1000 Mb/s, základní pásmo, kroucená dvojlinka. **100BASE-LX10** = 100 Mb/s, single-mode optika (dlouhá vlna), dosah **10 km**.',
      '**STP kabel** se musí správně uzemnit. Optiku nejde snadno odposlechnout a nevadí jí blesk.',
    ],
    extras: [{ title: 'Signál a pásmo', rows: [['symetrický', 'kroucená dvojlinka, dva dráty proti sobě'], ['asymetrický', 'koaxiál, drát + stínění'], ['baseband', 'jeden digitální signál (Ethernet)'], ['broadband', 'víc kanálů na nosných (Wi-Fi, TV)']] }],
    glossary: [['baseband', 'základní pásmo – jeden signál na kabelu'], ['broadband', 'přeložené pásmo – víc kanálů naráz'], ['symetrický přenos', 'dva dráty se zrcadlovým signálem']],
    questions: [
      mc('Co znamená BASE v 1000BASE-T?', ['Základní pásmo (baseband)', 'Základní rychlost', 'Bezdrátový přenos', 'Kategorie kabelu'], 'Celý kabel nese jeden signál.'),
      mc('Jaký signál vede kroucená dvojlinka?', ['Symetrický', 'Asymetrický', 'Světelný', 'Rádiový'], 'Dva dráty zrcadlově – ruší se tím rušení.'),
      mc('Co znamená LX10 v 100BASE-LX10?', ['Single-mode optika s dosahem 10 km', 'Kroucená dvojlinka 10 m', 'Koaxiál 10 Mb/s', 'Wi-Fi na kanálu 10'], 'Long-wavelength, 10 km.'),
      tf('Wi-Fi a kabelová televize využívají přeložené pásmo (broadband).', true, 'Víc kanálů na různých frekvencích.'),
    ],
  },
  7: {
    steps: [
      'Linková vrstva jako jediná přidává i **patičku** (FCS s **CRC**). Chyby jen **odhalí a rámec zahodí**, neopravuje je.',
      '**LLC** je softwarová část (ovladač), umí po jednom kabelu nést IPv4 i IPv6. **MAC** je hardwarová část v čipu karty.',
      'MAC adresa: 6 dvojic hex čísel (00:1A:2B:3C:4D:5E), první polovina **OUI** = výrobce. **FF:FF:FF:FF:FF:FF** = broadcast.',
      'Při kolizi u CSMA/CD obě stanice pošlou **JAM signál** a počkají náhodnou dobu. Ve **full-duplexu** se CSMA/CD vypíná – kolize nemůže nastat.',
    ],
    glossary: [['OUI', 'první polovina MAC – kód výrobce'], ['CRC', 'výpočet kontrolního součtu v FCS'], ['JAM signál', 'oznámení kolize všem']],
    questions: [
      mc('Co udělá linková vrstva s poškozeným rámcem?', ['Zahodí ho', 'Opraví ho', 'Pošle ho dál', 'Vrátí ho routeru'], 'Chyby jen detekuje.'),
      mc('Jaká je broadcastová MAC adresa?', ['FF:FF:FF:FF:FF:FF', '00:00:00:00:00:00', '127.0.0.1', 'FE80::1'], 'Zpráva pro všechny v síti.'),
      mc('Co určuje první polovina MAC adresy?', ['Výrobce karty (OUI)', 'Číslo VLAN', 'IP adresu', 'Port switche'], 'Druhá polovina je sériové číslo.'),
    ],
  },
  8: {
    steps: [
      'Linková vrstva doručuje „od souseda k sousedovi“, síťová **od konce ke konci** (end-to-end) přes různé sítě.',
      '**Každý port routeru** musí mít IP adresu z **jiné sítě**. Tabulka obsahuje cílovou síť, **metriku** a **next hop**.',
      '**ARP Request** jde jako **broadcast**, **ARP Reply** jako **unicast**.',
      'IPv6 má **zjednodušenou hlavičku** – routery ji zpracují rychleji.',
    ],
    glossary: [['end-to-end', 'od odesílatele až k příjemci přes víc sítí'], ['next hop', 'další router na cestě']],
    questions: [
      mc('Jak se posílá ARP Reply?', ['Unicastem', 'Broadcastem', 'Multicastem', 'Vůbec se neposílá'], 'Request je broadcast, odpověď jde jen tazateli.'),
      tf('Dva porty jednoho routeru mohou být ve stejné síti.', false, 'Každý port musí být v jiné síti.'),
    ],
  },
  9: {
    steps: [
      '**Socket** = IP adresa + port (192.168.1.10:80). **Socket pair** = zdrojový socket + cílový socket (4 údaje) – jednoznačně určí jedno spojení.',
      '**Demultiplexing:** na straně příjemce se data podle portů rozdělí zpátky do správných aplikací.',
      '**Kontrolní součet:** u TCP je povinný vždy; u UDP je v IPv4 **nepovinný**, v IPv6 **povinný**.',
      '**Segmentace (4. vrstva)** dělí data aplikace na segmenty. **Fragmentace (3. vrstva)** dělí IP paket, když je větší než **MTU** linky.',
    ],
    extras: [{ title: 'Segmentace × fragmentace', rows: [['segmentace', '4. vrstva, data z aplikace → segmenty'], ['fragmentace', '3. vrstva, router dělí paket větší než MTU'], ['MTU', 'největší paket, který linka unese (Ethernet 1500 B)']] }],
    glossary: [['socket pair', 'zdrojová IP:port + cílová IP:port'], ['MTU', 'maximální velikost paketu na lince'], ['fragmentace', 'dělení IP paketu na 3. vrstvě']],
    questions: [
      mc('Kolik údajů tvoří socket pair?', ['4 – zdrojová IP a port, cílová IP a port', '2 – IP a MAC', '1 – číslo portu', '6 – MAC, IP a port obou stran'], 'Tím je určené celé spojení.'),
      mc('Na které vrstvě probíhá fragmentace?', ['Síťové (3.)', 'Transportní (4.)', 'Linkové (2.)', 'Aplikační (7.)'], 'Segmentace je na 4. vrstvě.'),
      tf('Kontrolní součet UDP je v IPv6 povinný.', true, 'V IPv4 je nepovinný.'),
    ],
  },
  10: {
    steps: [
      '**HTTP** (80) je nešifrovaný; metody **GET** (stáhni stránku) a **POST** (pošli data, třeba formulář). **HTTPS** (443) šifruje přes certifikáty a TLS.',
      '**FTP** používá dva porty: **21** příkazy (přihlášení, výpis), **20** samotná data.',
      '**POP3** e-maily stáhne a ze serveru smaže (nevidíš je pak v mobilu). **IMAP** je nechá na serveru a synchronizuje.',
      '**DNS** se ptá postupně: kořenový server → **TLD** (.cz) → **autoritativní** server domény → IP adresa.',
      '**IPv6:** **SLAAC** – router oznámí prefix a PC si zbytek adresy vytvoří samo; **stavové DHCPv6** adresy přiděluje a eviduje jako DHCP u IPv4.',
      '**PULL × PUSH:** web je pull (klient si řekne), notifikace v mobilu jsou push (server posílá sám).',
    ],
    glossary: [['GET / POST', 'stažení stránky / odeslání dat'], ['SLAAC', 'automatická IPv6 adresa bez serveru'], ['TLD', 'doména nejvyššího řádu (.cz, .com)']],
    questions: [
      mc('Na kterém portu FTP posílá příkazy?', ['21', '20', '22', '80'], 'Port 20 je pro data.'),
      mc('Která metoda HTTP posílá vyplněný formulář?', ['POST', 'GET', 'PUSH', 'ACK'], 'GET stránku stahuje.'),
      mc('Který protokol nechává e-maily na serveru a synchronizuje je?', ['IMAP', 'POP3', 'SMTP', 'FTP'], 'POP3 je stáhne a smaže.'),
      tf('Při SLAAC si zařízení vytvoří IPv6 adresu samo podle prefixu od routeru.', true, 'Bez centrálního serveru.'),
    ],
  },
  11: {
    steps: [
      'Při handshaku si strany domluví **počáteční pořadová čísla**: SYN (moje číslo X) → SYN+ACK (moje Y, potvrzuji X+1) → ACK (potvrzuji Y+1).',
      '**Retransmise:** když potvrzení nepřijde včas, segment se pošle znovu.',
      '**Sliding window:** příjemce v ACK posílá **velikost okna** – kolik dat smí přijít bez dalšího potvrzení.',
      'Díky **socketům** prohlížeč ví, který kus dat patří do kterého z 20 otevřených panelů.',
    ],
    glossary: [['retransmise', 'opakované poslání ztraceného segmentu'], ['sliding window', 'posuvné okno – řízení toku TCP']],
    questions: [
      mc('Co posílá příjemce TCP ve velikosti okna?', ['Kolik dat smí přijít bez potvrzení', 'Svou MAC adresu', 'Číslo VLAN', 'TTL'], 'Řízení toku (flow control).'),
      mc('Co se stane, když nepřijde potvrzení ACK včas?', ['Segment se pošle znovu', 'Spojení se hned ukončí', 'Nic', 'Změní se port'], 'Retransmise.'),
    ],
  },
  12: {
    steps: [
      '**Hlavička IPv4:** zdrojová a cílová adresa, **TTL**, protokol (TCP/UDP), **kontrolní součet hlavičky**.',
      '**IANA** přiděluje bloky adres regionům a poskytovatelům. IPv4 (asi 4 miliardy) došly → **privátní adresy + NAT** (doma 192.168.x.x, ven jedna veřejná).',
      '**GUA** (global unicast) = veřejná IPv6, začíná **2000::/3**: global routing prefix (např. 48 b) + **subnet ID** (16 b) + **interface ID** (64 b).',
      '**LLA** (link-local) začíná **FE80::/10**, platí jen na lince, router ji nepustí dál. **Každé zařízení s IPv6 ji má.**',
      '**EUI-64:** PC vezme MAC (48 b), rozpůlí ji, doprostřed vloží **FFFE** a **obrátí 7. bit** zleva → 64bitové interface ID.',
      'Typy IPv6: **unicast** (1:1), **multicast** (skupině, nahrazuje broadcast), **anycast** (nejbližšímu ze skupiny). IPv6 má v sobě podporu **IPsec**.',
    ],
    extras: [{ title: 'IPv6 adresy', rows: [['GUA 2000::/3', 'veřejná, routovatelná'], ['LLA FE80::/10', 'jen na lince, má ji každé zařízení'], ['multicast FF00::/8', 'skupině (místo broadcastu)'], ['anycast', 'nejbližšímu ze skupiny serverů'], ['EUI-64', 'MAC + FFFE + obrácený 7. bit']] }],
    glossary: [['GUA', 'globální (veřejná) IPv6 adresa'], ['EUI-64', 'interface ID vytvořené z MAC'], ['anycast', 'doručení nejbližšímu ze skupiny']],
    questions: [
      mc('Čím začíná link-local adresa IPv6?', ['FE80::/10', '2000::/3', 'FF00::/8', '::1'], 'Platí jen na lince.'),
      mc('Co se při EUI-64 vkládá doprostřed MAC adresy?', ['FFFE', '0000', 'FE80', 'FFFF'], 'A obrátí se 7. bit.'),
      mc('Komu se doručí paket na anycast adresu?', ['Nejbližšímu zařízení ze skupiny', 'Všem v síti', 'Celé skupině', 'Nikomu'], 'Hodí se na rozložení zátěže.'),
      mc('Kolik bitů má interface ID v GUA adrese?', ['64', '16', '48', '128'], 'Prefix 48 + subnet 16 + interface 64.'),
    ],
  },
  13: {
    steps: [
      '**Kolik bitů si půjčit:** 2^n ≥ počet podsítí. Na 3 podsítě stačí 2 bity (4 podsítě) → z /24 je **/26**.',
      '**Hosté:** 32 − 26 = 6 bitů → 2^6 − 2 = **62**. Skok po 64: .0, .64, .128, .192.',
      'Podsítě zvyšují **bezpečnost a výkon** (méně broadcastu v každé).',
    ],
    extras: [{ title: '192.168.1.0/26', rows: [['1. podsíť', '.0 | hosté .1–.62 | broadcast .63'], ['2. podsíť', '.64 | .65–.126 | .127'], ['3. podsíť', '.128 | .129–.190 | .191'], ['4. podsíť', '.192 | .193–.254 | .255']] }],
    glossary: [['půjčené bity', 'bity hostové části použité pro podsítě']],
    questions: [
      mc('Kolik bitů si půjčíš na aspoň 3 podsítě?', ['2', '1', '3', '4'], '2^2 = 4 ≥ 3.'),
      mc('Jaká je první použitelná adresa podsítě 192.168.1.64/26?', ['192.168.1.65', '192.168.1.64', '192.168.1.63', '192.168.1.127'], '.64 je adresa sítě.'),
    ],
  },
  14: {
    steps: [
      'Vývoj u Xeroxu probíhal **1972–1975**, první verze jela po tlustém koaxu asi **3 Mb/s**. DIX (1980) zvýšil rychlost na 10 Mb/s.',
      '**Pole Délka/Typ (2 B):** hodnota **≤ 1500** = délka dat, **≥ 1536** (0x0600) = **EtherType** – jaký protokol je uvnitř (0x0800 = IPv4).',
      'Volitelně se do rámce vkládá **802.1Q tag** pro VLAN.',
      '**Mezera mezi rámci** (interframe gap): po rámci musí karta mlčet po dobu **96 bitů**.',
      'CSMA/CD rozepsané: **CS** poslouchám, **MA** vysílat smí kdokoli, **CD** poznám kolizi; pak JAM signál a náhodné čekání.',
    ],
    extras: [{ title: 'Ethernetový rámec', rows: [['preambule + SFD', '7 + 1 B, synchronizace'], ['cílová / zdrojová MAC', '6 + 6 B'], ['délka/typ', '2 B (≤1500 délka, ≥1536 EtherType)'], ['data', '46–1500 B'], ['FCS', '4 B, CRC']] }],
    glossary: [['EtherType', 'číslo protokolu uvnitř rámce'], ['interframe gap', 'povinná pauza 96 bitů mezi rámci']],
    questions: [
      mc('Co znamená hodnota 0x0800 v poli Typ?', ['Uvnitř je IPv4', 'Délka 2048 B', 'VLAN 800', 'Chybný rámec'], 'Hodnoty ≥ 1536 jsou EtherType.'),
      mc('Jak dlouhá je povinná mezera mezi rámci?', ['96 bitů', '8 bajtů dat', '1 sekunda', '64 bajtů'], 'Interframe gap.'),
      tf('Hodnota 1500 v poli Délka/Typ znamená délku dat.', true, 'Do 1500 délka, od 1536 typ.'),
    ],
  },
  15: {
    steps: [
      '**Přepínaný Ethernet:** místo sdíleného hubu má každý vlastní kabel do switche (hvězda) – všichni můžou komunikovat naráz.',
      '**Pointa pro komisi:** ve full-duplexu na switchi se **CSMA/CD automaticky vypíná**.',
      'Ethernet se používá i u poskytovatelů na velké vzdálenosti po optice (**Carrier Ethernet**).',
    ],
    glossary: [['Carrier Ethernet', 'Ethernet u operátorů na velké vzdálenosti']],
    questions: [
      mc('Co se stane s CSMA/CD ve full-duplexu?', ['Vypne se, není potřeba', 'Běží dvakrát rychleji', 'Změní se na CSMA/CA', 'Zablokuje port'], 'Kolize nemůžou nastat.'),
    ],
  },
  16: {
    steps: [
      '**Jak poznáš switch:** plochá krabice do racku s 24 nebo 48 stejnými porty RJ-45. **Router:** málo portů (2–4), často různých typů (LAN, WAN, optika).',
      'Router doma navíc dělá **NAT** a **DHCP server**.',
      'Koaxiál má konektor **BNC**; v počítačových sítích ho vytlačila kroucená dvojlinka.',
      'Ukázka: `line console 0` → `password cisco` → `login`; na switchi IP na `interface vlan 1`, na routeru přímo na port + `no shutdown`.',
    ],
    glossary: [['BNC', 'konektor koaxiálního kabelu']],
    questions: [
      mc('Podle čeho na první pohled poznáš switch?', ['Má hodně stejných portů RJ-45', 'Má antény', 'Má jen 2 porty', 'Nemá žádné porty'], '24 nebo 48 portů v řadě.'),
      mc('Jaký konektor má koaxiální kabel?', ['BNC', 'RJ-45', 'LC', 'USB'], 'RJ-45 je pro kroucenou dvojlinku.'),
    ],
  },
  17: {
    steps: [
      '**Cut-through** začne posílat po prvních **6 bajtech** (cílová MAC) – rychlé, ale pošle dál i poškozené rámce.',
      '**Alternate port** = zablokovaný port, který zastavuje smyčku.',
      '**Klasické STP** se z výpadku vzpamatuje za **30–50 s**, **RSTP** za **méně než 2 s**.',
      '**PortFast** – port k PC nečeká na STP, takže PC nemusí 30 s čekat na adresu z DHCP.',
      '**Agregace:** 4 kabely po 1 Gb/s = jeden logický kanál **4 Gb/s** + záloha.',
    ],
    glossary: [['alternate port', 'zablokovaný záložní port STP'], ['agregace', 'spojení linek do jednoho kanálu']],
    questions: [
      mc('Za jak dlouho se RSTP vzpamatuje z výpadku?', ['Za méně než 2 s', 'Za 30–50 s', 'Za 5 minut', 'Nikdy'], 'Klasické STP 30–50 s.'),
      mc('Jak se jmenuje port STP, který blokuje smyčku?', ['Alternate', 'Root', 'Designated', 'Trunk'], 'Je to záloha.'),
    ],
  },
  18: {
    steps: [
      '**Management VLAN** = jen pro správce (přístup přes SSH). **Nativní VLAN** = rámce bez štítku na trunku. VLAN 1 se z bezpečnostních důvodů nepoužívá.',
      '**DTP** (Dynamic Trunking Protocol) vyjedná trunk sám: **dynamic auto** čeká na výzvu, **dynamic desirable** trunk sám nabízí.',
      'VTP: **server** VLAN vytváří, **client** je přebírá, **transparent** je přepošle dál, ale nepřevezme.',
      '**PVST+** umí rozložit zátěž: pro VLAN 10 je root levý switch, pro VLAN 20 pravý.',
      'K prioritě switche se přičítá **Extended System ID** = číslo VLAN, pro kterou se STP počítá.',
    ],
    glossary: [['DTP', 'automatické vyjednání trunku'], ['Extended System ID', 'číslo VLAN přičtené k prioritě switche'], ['management VLAN', 'VLAN pro správu zařízení']],
    questions: [
      mc('Který režim DTP sám aktivně nabízí trunk?', ['Dynamic desirable', 'Dynamic auto', 'Access', 'Transparent'], 'Auto jen čeká.'),
      mc('Co je Extended System ID?', ['Číslo VLAN přičtené k prioritě switche', 'MAC adresa routeru', 'Heslo VTP', 'Číslo portu'], 'Používá se u PVST+.'),
      tf('Dva switche v režimu dynamic auto trunk nevytvoří.', true, 'Oba čekají, nikdo nenabídne.'),
    ],
  },
  19: {
    steps: [
      'Výhody statiky: **bezpečná**, nezatěžuje procesor. Nevýhoda: na výpadek nereaguje, u velké sítě je údržba peklo.',
      'Dynamické směrování žere **CPU, RAM a šířku pásma** a musí se zabezpečit (ověřování), aby falešný router nepodvrhl cesty.',
      '**Distance-vector** posílá celou tabulku sousedům v pravidelných intervalech, **link-state** posílá změny (**LSA**) jen při události.',
      'OSPF volí **DR** a **BDR** (hlavní a záložní router), aby si nemusely povídat všechny routery navzájem. **BGP** zvládne statisíce cest.',
    ],
    glossary: [['DR / BDR', 'hlavní a záložní router v OSPF'], ['LSA', 'oznámení o stavu linky v OSPF']],
    questions: [
      mc('Co volí OSPF, aby si nemusely povídat všechny routery navzájem?', ['DR a BDR', 'Root bridge', 'VTP server', 'Default gateway'], 'Designated a backup designated router.'),
      tf('Link-state protokol posílá aktualizace hlavně při změně.', true, 'Distance-vector posílá celou tabulku pravidelně.'),
    ],
  },
  20: {
    steps: [
      '**Link-state** zástupci: **OSPF, IS-IS**. RIPv1 posílá updaty **broadcastem**, RIPv2 **multicastem** a umí heslo. RIP pro IPv6 = **RIPng**.',
      '**Single-area OSPF:** vše v **area 0** – jednoduché, ale u velké sítě žere paměť. **Multi-area:** další oblasti kolem area 0, na hranici **ABR** (Area Border Router) posílá jen souhrn cest.',
      'Kód **S*** = výchozí statická cesta („brána poslední záchrany“). **D** u EIGRP je podle algoritmu **DUAL**.',
    ],
    extras: [{ title: 'Doplněné kódy', rows: [['S*', 'výchozí statická cesta (0.0.0.0/0)'], ['RIPng', 'RIP pro IPv6'], ['ABR', 'router na hranici oblastí OSPF'], ['IS-IS', 'další link-state protokol']] }],
    glossary: [['ABR', 'Area Border Router – hranice oblastí OSPF'], ['RIPng', 'RIP pro IPv6'], ['S*', 'výchozí statická cesta v tabulce']],
    questions: [
      mc('Co znamená v tabulce kód S*?', ['Výchozí statická cesta', 'Připojená síť', 'Cesta z OSPF', 'Chybná cesta'], 'Brána poslední záchrany.'),
      mc('Jak se jmenuje router na hranici oblastí OSPF?', ['ABR', 'DR', 'ASBR', 'BDR'], 'Area Border Router.'),
      mc('Jak se jmenuje RIP pro IPv6?', ['RIPng', 'RIPv3', 'RIPv6', 'OSPFv3'], 'RIP next generation.'),
      mc('Který protokol je stejně jako OSPF link-state?', ['IS-IS', 'RIP', 'EIGRP', 'BGP'], 'RIP a EIGRP jsou distance-vector.'),
    ],
  },
};
