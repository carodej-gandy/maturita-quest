# Bot pro kanál #testy – návod

Bot jen čte kanál **#testy** (co se píše a kdy). Nic nepíše, nemaže a nevidí jiné kanály.

## 1. Vytvořit bota (udělám já – Jakub)

1. https://discord.com/developers/applications → **New Application** → název „Maturita Quest“.
2. Vlevo **Bot** → zapnout **Message Content Intent** → **Reset Token** a token si uložit. Token nikomu neposílat.
3. Vlevo **OAuth2 → URL Generator**:
   - Scopes: **bot**
   - Bot Permissions: jen **View Channels** a **Read Message History**
4. Dole se vytvoří odkaz – ten pošlu adminovi.

## 2. Přidat bota na server (admin)

1. Otevřít odkaz od Jakuba a vybrat náš třídní server → **Autorizovat**.
2. Aby bot neviděl nic jiného: **Nastavení serveru → Role → Maturita Quest** a vypnout **Zobrazit kanály**. Pak v kanálu **#testy → Upravit kanál → Oprávnění** přidat roli **Maturita Quest** a povolit **Zobrazit kanál** a **Číst historii zpráv**.

Hotovo. Bota jde kdykoli vyhodit (pravým na něj → Vyhodit).
