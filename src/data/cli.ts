// Doplňovačka příkazů: ___ je místo, kam se píše odpověď.
export interface FillTask {
  id: string;
  task: string;
  prompt: string;
  /** První odpověď se ukazuje jako správná, ostatní se jen uznávají. */
  answers: string[];
  explain: string;
}

const fill = (id: string, task: string, prompt: string, answers: string[], explain: string): FillTask => ({
  id,
  task,
  prompt,
  answers,
  explain,
});

export const ciscoTasks: FillTask[] = [
  fill('c1', 'Přejdi do privilegovaného režimu', 'Switch> ___', ['enable', 'en'], 'Prompt se změní z > na #.'),
  fill('c2', 'Vstup do globální konfigurace', 'Router# ___ terminal', ['configure', 'conf'], 'configure terminal (zkráceně conf t).'),
  fill('c3', 'Pojmenuj router R1', 'Router(config)# ___ R1', ['hostname'], 'Prompt se hned změní na R1(config)#.'),
  fill('c4', 'Nastav hashované heslo privilegovaného režimu', 'R1(config)# enable ___ Tajne123', ['secret'], 'secret je hash, password je čitelné.'),
  fill('c5', 'Přiřaď rozhraní IP adresu', 'R1(config-if)# ip ___ 192.168.1.1 255.255.255.0', ['address', 'add'], 'ip address <adresa> <maska>.'),
  fill('c6', 'Zapni rozhraní', 'R1(config-if)# no ___', ['shutdown', 'shut'], 'Rozhraní routeru je ve výchozím stavu vypnuté.'),
  fill('c7', 'Vytvoř VLAN 10', 'S1(config)# ___ 10', ['vlan'], 'Pak můžeš zadat name.'),
  fill('c8', 'Nastav port jako přístupový', 'S1(config-if)# switchport mode ___', ['access'], 'Access port patří do jedné VLAN.'),
  fill('c9', 'Zařaď přístupový port do VLAN 10', 'S1(config-if)# switchport access ___ 10', ['vlan'], 'switchport access vlan 10.'),
  fill('c10', 'Nastav port jako trunk', 'S1(config-if)# switchport mode ___', ['trunk'], 'Trunk přenáší víc VLAN se značkou 802.1Q.'),
  fill('c11', 'Zapamatuj naučené MAC adresy', 'S1(config-if)# switchport port-security mac-address ___', ['sticky'], 'Adresy se zapíšou do running-config.'),
  fill('c12', 'Přidej statickou cestu', 'R1(config)# ip ___ 192.168.2.0 255.255.255.0 10.0.0.2', ['route'], 'ip route <síť> <maska> <next-hop>.'),
  fill('c13', 'Nastav výchozí cestu', 'R1(config)# ip route 0.0.0.0 ___ 203.0.113.1', ['0.0.0.0'], 'Síť i maska jsou samé nuly.'),
  fill('c14', 'Spusť OSPF proces 1', 'R1(config)# router ___ 1', ['ospf'], 'Číslo procesu je jen lokální.'),
  fill('c15', 'Zařaď síť 192.168.1.0/24 do OSPF', 'R1(config-router)# network 192.168.1.0 ___ area 0', ['0.0.0.255'], 'Wildcard maska je inverze masky.'),
  fill('c16', 'Zapni druhou verzi RIPu', 'R1(config-router)# version ___', ['2'], 'RIPv2 posílá masku.'),
  fill('c17', 'Vypni automatickou sumarizaci', 'R1(config-router)# no ___', ['auto-summary'], 'Jinak se sítě sumarizují podle tříd.'),
  fill('c18', 'Zobraz stručný přehled rozhraní', 'R1# show ip interface ___', ['brief', 'br'], 'Nejrychlejší kontrola stavu a adres.'),
  fill('c19', 'Ulož konfiguraci', 'R1# copy running-config ___', ['startup-config', 'start'], 'Jinak po restartu zmizí.'),
  fill('c20', 'Povol na VTY jen SSH', 'R1(config-line)# transport input ___', ['ssh'], 'Telnet posílá heslo nešifrovaně.'),
  fill('c21', 'ACL 10: povol síť 192.168.1.0/24', 'R1(config)# access-list 10 permit 192.168.1.0 ___', ['0.0.0.255'], 'V ACL se píše wildcard maska.'),
  fill('c22', 'Přiřaď ACL 10 na příchozí provoz', 'R1(config-if)# ip access-group 10 ___', ['in'], 'in = do rozhraní, out = ven.'),
  fill('c23', 'Zapni PAT na vnější rozhraní', 'R1(config)# ip nat inside source list 1 interface g0/1 ___', ['overload'], 'overload = překlad s porty.'),
  fill('c24', 'Vytvoř DHCP pool LAN', 'R1(config)# ip dhcp ___ LAN', ['pool'], 'Pak network, default-router a dns-server.'),
  fill('c25', 'Přeposílej DHCP na server 192.168.1.10', 'R1(config-if)# ip ___ 192.168.1.10', ['helper-address'], 'DHCP relay agent.'),
  fill('c26', 'Udělej switch kořenem STP pro VLAN 1', 'S1(config)# spanning-tree vlan 1 root ___', ['primary'], 'Sníží prioritu switche.'),
];

export const sqlTasks: FillTask[] = [
  fill('s1', 'Vyber všechny sloupce z tabulky zak', '___ * FROM zak;', ['SELECT'], 'DQL – dotazování.'),
  fill('s2', 'Jen žáci starší 18 let', 'SELECT jmeno FROM zak ___ vek > 18;', ['WHERE'], 'WHERE filtruje řádky.'),
  fill('s3', 'Počet žáků v každé třídě', 'SELECT trida, COUNT(*) FROM zak GROUP ___ trida;', ['BY'], 'GROUP BY seskupuje.'),
  fill('s4', 'Jen třídy s víc než 25 žáky', 'SELECT trida FROM zak GROUP BY trida ___ COUNT(*) > 25;', ['HAVING'], 'HAVING filtruje skupiny.'),
  fill('s5', 'Vlož nového žáka', "INSERT ___ zak (jmeno) VALUES ('Eva');", ['INTO'], 'INSERT INTO tabulka (sloupce) VALUES (…).'),
  fill('s6', 'Změň věk žáka 1', 'UPDATE zak ___ vek = 19 WHERE id = 1;', ['SET'], 'Bez WHERE by se změnili všichni!'),
  fill('s7', 'Smaž žáka 3', '___ FROM zak WHERE id = 3;', ['DELETE'], 'DELETE maže řádky.'),
  fill('s8', 'Definuj primární klíč', 'CREATE TABLE trida (id SERIAL ___ KEY, nazev TEXT);', ['PRIMARY'], 'PRIMARY KEY = jedinečný a NOT NULL.'),
  fill('s9', 'Definuj cizí klíč na tabulku trida', 'trida_id INTEGER ___ trida(id)', ['REFERENCES'], 'Referenční integrita.'),
  fill('s10', 'Přidej sloupec email', 'ALTER TABLE zak ___ COLUMN email VARCHAR(100);', ['ADD'], 'ALTER TABLE … ADD COLUMN.'),
  fill('s11', 'Smaž tabulku zak', 'DROP ___ zak;', ['TABLE'], 'Smaže data i strukturu.'),
  fill('s12', 'Všichni žáci, i bez třídy', 'SELECT * FROM zak z LEFT ___ trida t ON z.trida_id = t.id;', ['JOIN', 'OUTER JOIN'], 'LEFT JOIN nechá všechny zleva.'),
  fill('s13', 'Vytvoř pohled dospělých', 'CREATE ___ dospeli AS SELECT * FROM zak WHERE vek >= 18;', ['VIEW', 'OR REPLACE VIEW'], 'Pohled = uložený dotaz.'),
  fill('s14', 'Vytvoř index na jméně', 'CREATE ___ idx_jmeno ON zak (jmeno);', ['INDEX'], 'Zrychlí hledání podle jména.'),
  fill('s15', 'Zahaj transakci', '___; UPDATE ucet SET zustatek = 0; COMMIT;', ['BEGIN', 'START TRANSACTION'], 'BEGIN … COMMIT / ROLLBACK.'),
  fill('s16', 'Vrať se k savepointu', '___ TO SAVEPOINT sp1;', ['ROLLBACK'], 'Zruší jen změny po savepointu.'),
  fill('s17', 'Další hodnota sekvence', "SELECT ___('zak_id_seq');", ['nextval'], 'currval vrací poslední vygenerovanou.'),
  fill('s18', 'Návratový typ funkce', 'CREATE FUNCTION f() ___ integer AS $$ … $$ LANGUAGE plpgsql;', ['RETURNS'], 'Pozor: RETURNS v hlavičce, RETURN v těle.'),
  fill('s19', 'Trigger pro každý řádek', '… FOR EACH ___ EXECUTE FUNCTION loguj();', ['ROW'], 'FOR EACH STATEMENT by běžel jednou.'),
  fill('s20', 'Přiděl učiteli právo číst', '___ SELECT ON zak TO ucitel;', ['GRANT'], 'DCL: GRANT a REVOKE.'),
  fill('s21', 'Jen prvních 10 řádků', 'SELECT * FROM zak ORDER BY jmeno ___ 10;', ['LIMIT'], 'LIMIT omezí počet řádků.'),
  fill('s22', 'Žáci bez e-mailu', 'SELECT * FROM zak WHERE email IS ___;', ['NULL'], 'Nikdy ne = NULL.'),
  fill('s23', 'Bez duplicitních tříd', 'SELECT ___ trida FROM zak;', ['DISTINCT'], 'DISTINCT odstraní opakování.'),
  fill('s24', 'Seřaď sestupně', 'SELECT * FROM zak ORDER BY vek ___;', ['DESC'], 'ASC je výchozí.'),
];
