// Rozšíření lekcí Testu z DAS (zhruba o polovinu víc látky). Otázky se přidávají na konec, ať zůstanou id.
import type { Extra, Question } from '../types';
import { mc, tf } from './make';

export interface More {
  steps: string[];
  extras?: Extra[];
  glossary: [string, string][];
  questions: Omit<Question, 'id'>[];
}

export const MORE: Record<number, More> = {
  1: {
    steps: [
      '**Síťové prvky podrobněji:** koncová zařízení (PC, server, tiskárna, IP telefon), zprostředkující (switch, router, AP, firewall), média (měď, optika, vzduch).',
      '**Služby sítě:** sdílení souborů a tiskáren, e-mail, web, VoIP, cloud.',
      'Na moderní (konvergovanou) síť se kladou 4 požadavky: **odolnost** (záložní cesty), **škálovatelnost** (jde rozšiřovat), **QoS** (přednost pro hovory a video) a **bezpečnost**.',
    ],
    extras: [{ title: 'Milníky internetu', rows: [['1969', 'ARPANET – první 4 uzly v USA'], ['1971', 'první e-mail (Ray Tomlinson, zavináč @)'], ['1983', 'přechod na TCP/IP, vznik DNS'], ['1991', 'WWW zveřejněn'], ['1992', 'ČR připojena k internetu'], ['2007', 'iPhone – nástup mobilního internetu']] }],
    glossary: [['QoS', 'Quality of Service – přednost pro citlivý provoz'], ['škálovatelnost', 'síť jde snadno rozšířit']],
    questions: [
      mc('Co znamená QoS?', ['Upřednostnění důležitého provozu (hovory, video)', 'Rychlost kabelu', 'Typ adresy', 'Šifrování Wi-Fi'], 'Quality of Service.'),
      mc('Kdy byla ČR připojena k internetu?', ['1992', '1969', '1983', '2001'], '13. 2. 1992.'),
      tf('Odolná síť má záložní cesty pro případ výpadku.', true, 'Odolnost = redundance.'),
    ],
  },
  2: {
    steps: [
      '**Podle přenosového média:** metalické, optické, bezdrátové sítě.',
      '**Intranet** = privátní firemní síť s technologiemi internetu. **Extranet** = část intranetu zpřístupněná partnerům.',
      'Při rozhodování o topologii zvažuješ **cenu, spolehlivost a rozšiřitelnost**.',
    ],
    extras: [{ title: 'Aktivní × pasivní prvky', rows: [['aktivní', 'switch, router, AP, hub, repeater, firewall – mají napájení'], ['pasivní', 'kabel, konektor, zásuvka, patch panel, rack']] }],
    glossary: [['intranet', 'privátní síť firmy'], ['extranet', 'část intranetu pro partnery']],
    questions: [
      mc('Co je extranet?', ['Část firemní sítě zpřístupněná partnerům', 'Veřejný internet', 'Síť jednoho PC', 'Druh kabelu'], 'Intranet je jen pro zaměstnance.'),
      mc('Která síť pokrývá území města?', ['MAN', 'PAN', 'LAN', 'VLAN'], 'Metropolitan Area Network.'),
      tf('Half-duplex znamená, že se vysílá střídavě oběma směry.', true, 'Jako vysílačka.'),
    ],
  },
  3: {
    steps: [
      '**Síťová karta (NIC)** spojuje koncové zařízení s médiem a nese MAC adresu.',
      '**Strukturovaná kabeláž:** zásuvky → horizontální kabely → patch panel v racku → switch.',
      '**Dekapsulace:** příjemce postupně odebírá hlavičky zdola nahoru, až zbudou data pro aplikaci.',
    ],
    extras: [{ title: 'Enkapsulace krok za krokem', rows: [['data', 'aplikace (např. web)'], ['segment', '+ hlavička TCP/UDP s porty'], ['paket', '+ hlavička IP s adresami'], ['rámec', '+ MAC adresy a FCS'], ['bity', 'signál na médiu']] }],
    glossary: [['NIC', 'síťová karta'], ['patch panel', 'zakončení kabelů v racku']],
    questions: [
      mc('Co přidá síťová vrstva při enkapsulaci?', ['Hlavičku s IP adresami', 'MAC adresy', 'Číslo portu', 'Nic'], 'Vznikne paket.'),
      mc('Co nese síťová karta?', ['MAC adresu', 'IP routeru', 'DNS záznam', 'Port 80'], 'MAC je vypálená v NIC.'),
      tf('Při dekapsulaci se hlavičky odebírají zdola nahoru.', true, 'Od fyzické vrstvy k aplikaci.'),
    ],
  },
  4: {
    steps: [
      '**Výhody vrstev:** výrobci se drží standardu, vrstva jde vyměnit bez změny ostatních, snazší výuka a hledání chyb.',
      '**Standardy** vydávají organizace: **ISO**, **IEEE** (Ethernet, Wi-Fi), **IETF** (RFC dokumenty, TCP/IP), **ITU**.',
      'Příklad: na webu spolupracují HTTP (aplikace) → TCP (transport) → IP (síť) → Ethernet (rozhraní).',
    ],
    extras: [{ title: 'Kdo vydává standardy', rows: [['ISO', 'model OSI'], ['IEEE', '802.3 Ethernet, 802.11 Wi-Fi'], ['IETF', 'RFC – protokoly internetu'], ['IANA', 'čísla portů a IP adresy']] }],
    glossary: [['RFC', 'dokument popisující internetový standard'], ['IEEE', 'organizace pro standardy LAN']],
    questions: [
      mc('Kdo vydává standardy Ethernetu a Wi-Fi?', ['IEEE', 'IETF', 'IANA', 'W3C'], 'Řada 802.'),
      mc('V jakých dokumentech jsou popsány protokoly internetu?', ['RFC', 'PDF', 'ISO 9001', 'EULA'], 'Request for Comments od IETF.'),
      tf('Díky vrstvám jde změnit jednu vrstvu bez přepisování ostatních.', true, 'Hlavní výhoda modelu.'),
    ],
  },
  5: {
    steps: [
      '**Protokoly po vrstvách:** 7 HTTP, FTP, DNS, SMTP; 6 SSL/TLS, JPEG; 5 NetBIOS, RPC; 4 TCP, UDP; 3 IP, ICMP; 2 Ethernet, Wi-Fi, PPP; 1 kabely a signály.',
      'Vrstvy 1–3 se nazývají **nižší (síťové)**, 5–7 **vyšší (aplikační)**, 4 je spojka mezi nimi.',
      'Každá vrstva **poskytuje službu vrstvě nad sebou** a využívá vrstvu pod sebou.',
    ],
    extras: [{ title: 'Pomůcka zdola', rows: [['F L S T R P A', 'fyzická, linková, síťová, transportní, relační, prezentační, aplikační'], ['zdola česky', 'Franta Lízal Sladkou Třešňovou Rybízovou Pomerančovou Andulku']] }],
    glossary: [['peer-to-peer komunikace vrstev', 'vrstva mluví se stejnou vrstvou na druhé straně'], ['služba vrstvy', 'co vrstva nabízí té nad sebou']],
    questions: [
      mc('Do které vrstvy patří TLS (šifrování)?', ['Prezentační', 'Fyzická', 'Linková', 'Síťová'], 'Šifrování = prezentační.'),
      mc('Na které vrstvě je protokol ICMP?', ['Síťové', 'Transportní', 'Aplikační', 'Linkové'], 'ICMP patří k IP.'),
      tf('Transportní vrstva je spojka mezi nižšími a vyššími vrstvami.', true, 'Vrstva 4.'),
    ],
  },
  6: {
    steps: [
      '**Signály:** metalika = elektrické napětí, optika = světelné pulzy (laser/LED), bezdrát = rádiové vlny.',
      '**Kódování** převádí bity na změny signálu (např. Manchester, NRZ).',
      '**Zapojení UTP:** standardy T568A a T568B; **přímý** kabel (PC–switch), **křížený** (PC–PC, switch–switch). Dnes to řeší Auto-MDIX.',
      '**Šířka pásma** = kolik bitů za sekundu (b/s), **propustnost** = kolik reálně projde.',
    ],
    extras: [{ title: 'Optika: single × multi-mode', rows: [['single-mode', 'tenké jádro (9 µm), laser, desítky km'], ['multi-mode', 'silnější jádro (50/62,5 µm), LED, stovky m'], ['konektory', 'LC, SC, ST']] }],
    glossary: [['šířka pásma', 'maximální rychlost média v b/s'], ['Auto-MDIX', 'port pozná přímý i křížený kabel']],
    questions: [
      mc('Jakým kabelem se dřív spojovaly dva počítače napřímo?', ['Kříženým', 'Přímým', 'Koaxiálním', 'USB'], 'Stejná zařízení = křížený.'),
      mc('Co nese optické vlákno?', ['Světelné pulzy', 'Elektrické napětí', 'Rádiové vlny', 'Zvuk'], 'Světlo v jádru vlákna.'),
      tf('Propustnost bývá nižší než šířka pásma.', true, 'Reálně projde méně než teoretické maximum.'),
    ],
  },
  7: {
    steps: [
      '**Struktura rámce:** hlavička (cílová a zdrojová MAC, typ), data, zápatí s **FCS**.',
      '**Deterministický přístup** (token – kdo má pověření, vysílá) × **soupeřivý** (CSMA – kdo dřív, ten dřív).',
      '**Metody přepínání:** store-and-forward (přijme celý rámec a zkontroluje FCS) × cut-through (pošle hned po přečtení cílové MAC).',
      '**MAC tabulka** má časovač (aging, typicky 300 s) – staré záznamy se mažou.',
    ],
    extras: [{ title: 'Přístupové metody', rows: [['CSMA/CD', 'Ethernet – posloucháš, při kolizi přestaneš a čekáš'], ['CSMA/CA', 'Wi-Fi – kolizím se předchází potvrzováním'], ['token passing', 'Token Ring – vysílá jen ten s pověřením']] }],
    glossary: [['store-and-forward', 'switch přijme celý rámec a zkontroluje ho'], ['cut-through', 'switch posílá hned po cílové MAC']],
    questions: [
      mc('Která metoda přepínání kontroluje celý rámec před odesláním?', ['Store-and-forward', 'Cut-through', 'Flooding', 'Token'], 'Proto zahodí poškozené rámce.'),
      mc('Kde v rámci je FCS?', ['Na konci (zápatí)', 'Na začátku', 'Uprostřed dat', 'V IP hlavičce'], 'Kontrolní součet je poslední.'),
      tf('Token passing je deterministická přístupová metoda.', true, 'Vysílá jen ten s pověřením.'),
    ],
  },
  8: {
    steps: [
      '**IP hlavička** obsahuje: verzi, TTL, protokol (TCP/UDP), zdrojovou a cílovou IP.',
      '**ARP krok za krokem:** PC pošle broadcast „kdo má IP X?“, majitel odpoví svou MAC, PC si ji uloží do **ARP tabulky** (`arp -a`).',
      '**ICMP zprávy:** Echo Request/Reply (ping), Destination Unreachable, Time Exceeded (využívá tracert).',
      '**Router** spojuje sítě, odděluje broadcastové domény a vybírá cestu podle směrovací tabulky.',
    ],
    extras: [{ title: 'Užitečné příkazy', rows: [['ping', 'je cíl dosažitelný?'], ['tracert', 'přes které routery paket jde'], ['arp -a', 'ARP tabulka (IP ↔ MAC)'], ['ipconfig', 'moje IP, maska, brána']] }],
    glossary: [['ARP tabulka', 'zapamatované dvojice IP – MAC'], ['Echo Request', 'ICMP zpráva, kterou posílá ping']],
    questions: [
      mc('Jak ARP zjistí MAC adresu?', ['Pošle broadcast a majitel IP odpoví', 'Zeptá se DNS serveru', 'Přečte ji z IP adresy', 'Zeptá se routeru v internetu'], 'ARP Request je broadcast.'),
      mc('Kterým příkazem zobrazíš ARP tabulku?', ['arp -a', 'ping', 'tracert', 'nslookup'], 'Ve Windows i Linuxu.'),
      tf('Router odděluje broadcastové domény.', true, 'Broadcast přes router neprojde.'),
    ],
  },
  9: {
    steps: [
      '**Rozsahy portů:** 0–1023 dobře známé, 1024–49151 registrované, 49152–65535 dynamické (klient).',
      '**Spolehlivost TCP:** pořadová čísla, potvrzování (ACK), opakování ztracených segmentů.',
      '**Multiplexing:** přes jedno síťové spojení běží najednou víc aplikací, rozliší je porty.',
    ],
    extras: [{ title: 'Známé porty', rows: [['20/21', 'FTP'], ['22', 'SSH'], ['23', 'Telnet'], ['25', 'SMTP'], ['53', 'DNS'], ['67/68', 'DHCP'], ['80 / 443', 'HTTP / HTTPS']] }],
    glossary: [['dobře známé porty', 'rozsah 0–1023 pro hlavní služby'], ['multiplexing', 'víc aplikací přes jedno spojení']],
    questions: [
      mc('Jaký rozsah mají dobře známé porty?', ['0–1023', '1024–49151', '49152–65535', '0–255'], 'Vyhrazené pro základní služby.'),
      mc('Na jakém portu běží SSH?', ['22', '23', '25', '21'], 'Telnet má 23.'),
      tf('Klient obvykle používá náhodný vysoký port.', true, 'Dynamický rozsah 49152–65535.'),
    ],
  },
  10: {
    steps: [
      '**DNS podrobněji:** hierarchie kořen (.) → TLD (.cz) → doména (seznam.cz); záznamy A (IPv4), AAAA (IPv6), MX (pošta), CNAME (alias).',
      '**DHCP** přiděluje adresu na dobu (**lease**); v jiné síti pomůže **DHCP relay** (`ip helper-address`).',
      '**Model peer-to-peer** v aplikacích: torrenty, kde si klienti posílají data navzájem.',
    ],
    extras: [{ title: 'DHCP – DORA', rows: [['Discover', 'klient broadcastem hledá server'], ['Offer', 'server nabídne adresu'], ['Request', 'klient o ni požádá'], ['Acknowledge', 'server potvrdí']] }],
    glossary: [['lease', 'doba pronájmu IP adresy z DHCP'], ['MX záznam', 'určuje poštovní server domény']],
    questions: [
      mc('Který DNS záznam určuje poštovní server?', ['MX', 'A', 'AAAA', 'CNAME'], 'Mail eXchanger.'),
      mc('Co je DHCP lease?', ['Doba pronájmu IP adresy', 'Typ útoku', 'Heslo k Wi-Fi', 'DNS záznam'], 'Po vypršení se obnovuje.'),
      tf('DNS záznam AAAA obsahuje IPv6 adresu.', true, 'A je IPv4.'),
    ],
  },
  11: {
    steps: [
      '**Hlavička TCP** má mimo jiné: zdrojový a cílový port, pořadové číslo, číslo potvrzení, příznaky (SYN, ACK, FIN, RST), velikost okna.',
      '**Hlavička UDP** má jen 4 pole: zdrojový port, cílový port, délku a kontrolní součet.',
      '**Ukončení TCP** probíhá ve 4 krocích: FIN → ACK → FIN → ACK.',
    ],
    extras: [{ title: 'Kdo co používá', rows: [['TCP', 'HTTP(S), FTP, SMTP, SSH, POP3, IMAP'], ['UDP', 'DNS, DHCP, TFTP, VoIP, streamy, hry'], ['obojí', 'DNS (velké odpovědi přes TCP)']] }],
    glossary: [['RST', 'příznak pro okamžité zrušení spojení'], ['pořadové číslo', 'určuje pořadí bajtů v TCP']],
    questions: [
      mc('Kolik kroků má ukončení TCP spojení?', ['4', '3', '2', '1'], 'FIN, ACK, FIN, ACK.'),
      mc('Které pole hlavička UDP nemá?', ['Pořadové číslo', 'Zdrojový port', 'Cílový port', 'Kontrolní součet'], 'UDP pořadí nehlídá.'),
      tf('DHCP běží přes UDP.', true, 'Porty 67 a 68.'),
    ],
  },
  12: {
    steps: [
      '**Druhy adres:** unicast (jednomu), broadcast (všem v síti), multicast (skupině, 224–239).',
      '**Převod z desítkové do dvojkové:** odečítej váhy od 128 dolů. 172 = 128 + 32 + 8 + 4 → **10101100**.',
      '**IPv6 zkracování:** vynech úvodní nuly ve skupině, jednu řadu nulových skupin nahraď `::` (jen jednou!). 2001:0db8:0000:0000:0000:0000:0000:0001 → **2001:db8::1**.',
      '**Druhy IPv6 adres:** globální (2000::/3), link-local (FE80::/10), multicast (FF00::/8); broadcast IPv6 nemá.',
    ],
    extras: [{ title: 'Speciální IPv4 adresy', rows: [['0.0.0.0', 'tahle síť / výchozí cesta'], ['127.0.0.1', 'loopback'], ['255.255.255.255', 'broadcast'], ['169.254.x.x', 'APIPA – PC nedostalo adresu z DHCP']] }],
    glossary: [['unicast', 'adresa jednoho zařízení'], ['APIPA', 'nouzová adresa 169.254.x.x bez DHCP'], ['link-local', 'IPv6 adresa platná jen na lince (FE80::)']],
    questions: [
      mc('Jak se zkrátí 2001:0db8:0000:0000:0000:0000:0000:0001?', ['2001:db8::1', '2001:db8:1', '21:db8::1', '2001::db8::1'], 'Dvojtečky :: jen jednou.'),
      mc('Co znamená adresa 169.254.x.x?', ['PC nedostalo adresu z DHCP', 'Adresa routeru', 'Veřejná adresa', 'Multicast'], 'APIPA.'),
      tf('IPv6 nemá broadcast.', true, 'Nahrazuje ho multicast.'),
    ],
  },
  13: {
    steps: [
      '**Postup výpočtu podsítě:** 1) kolik hostů potřebuji, 2) najdi nejmenší 2^n − 2 ≥ hosté, 3) prefix = 32 − n, 4) krok (velikost bloku) = 2^n, 5) vypiš síť, první host, poslední host, broadcast.',
      '**Příklad VLSM** na 192.168.10.0/24: LAN A 100 hostů → /25 (.0–.127), LAN B 50 → /26 (.128–.191), LAN C 20 → /27 (.192–.223), spoj routerů → /30 (.224–.227).',
      '**Agregace (sumarizace):** víc sítí se v tabulce zapíše jedním kratším prefixem (192.168.0.0/24 + 192.168.1.0/24 = 192.168.0.0/23).',
    ],
    glossary: [['velikost bloku', 'počet adres v podsíti (2^n)'], ['sumarizace', 'sloučení víc sítí do jedné cesty']],
    questions: [
      mc('Jakou masku zvolíš pro 100 hostů?', ['/25', '/26', '/27', '/24'], '/25 má 126 hostů, /26 jen 62.'),
      mc('Kolik adres má blok /27?', ['32', '30', '64', '16'], '2^5 = 32 (z toho 30 hostů).'),
      tf('192.168.0.0/24 a 192.168.1.0/24 jdou shrnout do 192.168.0.0/23.', true, 'Sumarizace.'),
    ],
  },
  14: {
    steps: [
      '**Ethernet II (DIX) × IEEE 802.3:** pole za MAC adresami je v DIX **typ** (např. 0x0800 = IPv4), v 802.3 **délka**. Dnes se používá hlavně Ethernet II.',
      '**Označení standardů:** 10BASE-T = 10 Mb/s, základní pásmo, T = kroucená dvojlinka; 100BASE-TX, 1000BASE-T, 10GBASE-T.',
      '**Historie médií:** 10BASE5 tlustý koax (500 m), 10BASE2 tenký koax (185 m), 10BASE-T (1990) UTP.',
    ],
    extras: [{ title: 'Rychlosti Ethernetu', rows: [['Ethernet', '10 Mb/s'], ['Fast Ethernet', '100 Mb/s (1995)'], ['Gigabit Ethernet', '1 Gb/s (1998–99)'], ['10 Gigabit', '10 Gb/s (2002)'], ['dnes v datacentrech', '100–800 Gb/s']] }],
    glossary: [['Ethernet II', 'rámec DIX s polem typ'], ['10BASE-T', '10 Mb/s po kroucené dvojlince']],
    questions: [
      mc('Co znamená „T“ v 10BASE-T?', ['Kroucená dvojlinka', 'Terabit', 'Token', 'Tenký koax'], 'Twisted pair.'),
      mc('Jakou rychlost má Fast Ethernet?', ['100 Mb/s', '10 Mb/s', '1 Gb/s', '10 Gb/s'], 'Fast = 100.'),
      tf('Minimální velikost ethernetového rámce je 64 bajtů.', true, 'Kratší rámec je chybný (runt).'),
    ],
  },
  15: {
    steps: [
      '**Proč kolize zmizely:** switch a **full-duplex** – každé zařízení má vlastní linku, kde se vysílá i přijímá zároveň.',
      '**Broadcast storm:** ve smyčce mezi switchi broadcasty krouží bez konce – proto STP.',
      '**VLAN** dělí jeden switch na víc broadcastových domén.',
      '**Budoucnost:** jednopárový Ethernet (SPE) pro auta a průmysl, 1,6 Tb/s ve vývoji, Ethernet jako páteř cloudu a 5G.',
    ],
    extras: [{ title: 'Kreslení domén', rows: [['hub + 4 PC', '1 kolizní, 1 broadcastová'], ['switch + 4 PC', '4 kolizní, 1 broadcastová'], ['router se 2 sítěmi', '2 broadcastové domény'], ['switch se 2 VLAN', '2 broadcastové domény']] }],
    glossary: [['broadcast storm', 'zahlcení sítě broadcasty ve smyčce'], ['SPE', 'Single Pair Ethernet pro auta a průmysl']],
    questions: [
      mc('Co rozdělí switch na víc broadcastových domén?', ['VLAN', 'Hub', 'Delší kabel', 'Full-duplex'], 'Každá VLAN = vlastní broadcastová doména.'),
      mc('Co způsobí smyčka mezi switchi bez STP?', ['Broadcast storm', 'Rychlejší síť', 'Novou IP adresu', 'Nic'], 'Broadcasty krouží donekonečna.'),
      tf('Ve full-duplexu na switchi nevznikají kolize.', true, 'Vysílá a přijímá se zvlášť.'),
    ],
  },
  16: {
    steps: [
      '**Režimy IOS:** uživatelský `R1>` → privilegovaný `R1#` (enable) → globální konfigurace `R1(config)#` → rozhraní `R1(config-if)#`.',
      '**SSH místo Telnetu:** `ip domain-name skola.cz`, `crypto key generate rsa`, `username admin secret heslo`, `line vty 0 4` → `transport input ssh` → `login local`.',
      '**Kontrola:** `show running-config`, `show ip interface brief`, `show version`.',
    ],
    extras: [{ title: 'Režimy IOS', rows: [['R1>', 'uživatelský – jen základní show'], ['R1#', 'privilegovaný – vše zobrazit, uložit'], ['R1(config)#', 'globální konfigurace'], ['R1(config-if)#', 'konfigurace rozhraní']] }],
    glossary: [['show ip interface brief', 'rychlý přehled rozhraní a IP'], ['NVRAM', 'paměť, kde je uložená startup-config']],
    questions: [
      mc('Jak vypadá výzva privilegovaného režimu?', ['R1#', 'R1>', 'R1(config)#', 'R1$'], 'Do něj vede enable.'),
      mc('Který příkaz povolí jen SSH na vty linkách?', ['transport input ssh', 'ssh enable', 'login ssh', 'service ssh'], 'V line vty.'),
      tf('Startup-config je uložená v NVRAM.', true, 'Running-config je v RAM.'),
    ],
  },
  17: {
    steps: [
      '**Role portů STP:** root port (nejlepší cesta k rootu), designated (posílá do segmentu), blokovaný (alternativní). RSTP přidává alternate a backup.',
      '**Port cost STP:** 10 Mb/s = 100, 100 Mb/s = 19, 1 Gb/s = 4 – menší je lepší.',
      '**EtherChannel podmínky:** všechny porty stejná rychlost, duplex a VLAN nastavení. LACP módy active/passive, PAgP desirable/auto.',
      '**PortFast** pro porty k PC: port jde hned do forwarding, **BPDU Guard** ho vypne, když na něj přijde switch.',
    ],
    extras: [{ title: 'Stavy STP', rows: [['blocking', 'nic neposílá, jen poslouchá BPDU (20 s)'], ['listening', 'volí role (15 s)'], ['learning', 'učí se MAC (15 s)'], ['forwarding', 'normální provoz']] }],
    glossary: [['BPDU', 'zprávy, kterými si switche vyměňují info pro STP'], ['PortFast', 'port k PC jde rovnou do forwarding']],
    questions: [
      mc('Jak se jmenují zprávy STP?', ['BPDU', 'LSA', 'ARP', 'Hello OSPF'], 'Bridge Protocol Data Unit.'),
      mc('Který port vede k root bridge nejlepší cestou?', ['Root port', 'Designated port', 'Blokovaný port', 'Trunk'], 'Každý ne-root switch má jeden.'),
      tf('Porty v EtherChannelu musí mít stejnou rychlost a duplex.', true, 'Jinak se svazek nevytvoří.'),
    ],
  },
  18: {
    steps: [
      '**Konfigurace router-on-a-stick:** `interface g0/0.10` → `encapsulation dot1Q 10` → `ip address 192.168.10.1 255.255.255.0`; port switche k routeru je trunk.',
      '**Konfigurace L3 switch:** `ip routing`, `interface vlan 10` → `ip address 192.168.10.1 255.255.255.0` → `no shutdown`.',
      '**Hlasová VLAN:** IP telefon a PC na jednom portu (`switchport voice vlan 150`).',
      '**Bezpečnost:** nativní VLAN změň z 1 a nepoužívané porty dej do „mrtvé“ VLAN.',
    ],
    glossary: [['subrozhraní', 'logická část fyzického portu routeru (g0/0.10)'], ['voice VLAN', 'VLAN pro IP telefony']],
    questions: [
      mc('Který příkaz zapne směrování na L3 switchi?', ['ip routing', 'router on', 'enable routing', 'switchport routing'], 'Bez něj SVI neroutují.'),
      mc('Jak nastavíš subrozhraní pro VLAN 10?', ['encapsulation dot1Q 10', 'vlan 10 trunk', 'switchport access vlan 10', 'ip vlan 10'], 'Na g0/0.10.'),
      tf('Nativní VLAN je kvůli bezpečnosti lepší změnit z VLAN 1.', true, 'Ochrana proti VLAN hopping.'),
    ],
  },
  19: {
    steps: [
      '**Čtení směrovací tabulky:** `S 10.0.0.0/8 [1/0] via 192.168.1.2` = statická cesta, AD 1, metrika 0, další skok 192.168.1.2.',
      '**Typy statických cest:** standardní, výchozí (0.0.0.0/0), sumární, plovoucí (záložní s vyšší AD).',
      '**Konvergence** = doba, než se všechny routery shodnou na nové topologii po změně.',
      '**Distance-vector × link-state:** DV posílá sousedům svou tabulku („směrování podle cedulí“), LS posílá info o linkách všem a každý si spočítá mapu.',
    ],
    extras: [{ title: 'Administrativní vzdálenost', rows: [['připojená', '0'], ['statická', '1'], ['EIGRP', '90'], ['OSPF', '110'], ['RIP', '120'], ['neznámá', '255 = nepoužije se']] }],
    glossary: [['konvergence', 'ustálení směrování po změně'], ['plovoucí statická cesta', 'záložní statická cesta s vyšší AD']],
    questions: [
      mc('Co znamená [1/0] u statické cesty?', ['AD 1 a metrika 0', 'Port 1, VLAN 0', '1 skok, 0 chyb', 'Verze 1.0'], '[AD/metrika].'),
      mc('Co je plovoucí statická cesta?', ['Záložní cesta s vyšší AD', 'Cesta přes Wi-Fi', 'Cesta bez masky', 'Dynamická cesta'], 'Použije se až při výpadku hlavní.'),
      tf('Konvergence je doba, než se routery shodnou na topologii.', true, 'Čím rychlejší, tím lépe.'),
    ],
  },
  20: {
    steps: [
      '**Konfigurace RIPv2:** `router rip` → `version 2` → `network 192.168.1.0` → `no auto-summary`.',
      '**Konfigurace OSPF:** `router ospf 1` → `network 192.168.1.0 0.0.0.255 area 0` (wildcard maska = obrácená maska).',
      '**Konfigurace EIGRP:** `router eigrp 100` (číslo AS musí sedět na všech routerech) → `network 192.168.1.0`.',
      '**OSPF postup:** Hello → sousedství → výměna LSA (stavů linek) → každý má stejnou mapu (LSDB) → Dijkstra spočítá nejkratší cesty.',
      '**Problémy distance-vector:** pomalá konvergence a směrovací smyčky; brání jim split horizon, route poisoning a hold-down časovače.',
    ],
    extras: [{ title: 'Ověřovací příkazy', rows: [['show ip route', 'směrovací tabulka'], ['show ip protocols', 'běžící protokoly a sítě'], ['show ip ospf neighbor', 'sousedé OSPF'], ['show ip eigrp neighbors', 'sousedé EIGRP']] }],
    glossary: [['wildcard maska', 'obrácená maska (0.0.0.255 pro /24)'], ['split horizon', 'cestu neposílej zpátky tam, odkud přišla'], ['LSDB', 'databáze stavů linek v OSPF']],
    questions: [
      mc('Jaká wildcard maska patří k /24 v OSPF?', ['0.0.0.255', '255.255.255.0', '0.0.255.255', '255.0.0.0'], 'Obrácená maska.'),
      mc('Co musí u EIGRP sedět na všech routerech?', ['Číslo AS', 'Hostname', 'Heslo enable', 'Číslo VLAN'], 'router eigrp 100.'),
      mc('Co dělá split horizon?', ['Neposílá cestu zpět tam, odkud přišla', 'Dělí síť na VLAN', 'Šifruje aktualizace', 'Zrychluje Wi-Fi'], 'Brání smyčkám u DV protokolů.'),
      tf('RIPv2 se zapíná příkazem version 2.', true, 'Pod router rip.'),
    ],
  },
};
