import { app, BrowserWindow, dialog, ipcMain, Menu, shell, type IpcMainInvokeEvent } from 'electron';
import { existsSync, readFileSync, promises as fs } from 'node:fs';
import path from 'node:path';

const FILES: Record<string, string> = { progress: 'progress.json', content: 'content.json' };

let win: BrowserWindow | null = null;

/**
 * Verze pro spolužáky má v package.json "remoteUrl" (GitHub Pages). Appka pak při startu načte
 * nejnovější verzi z webu a uloží si ji pro offline; bez internetu použije uloženou, jinak tu přibalenou.
 */
// MQ_LOCAL=1 spustí místní build (při úpravách před pushem).
const REMOTE: string | undefined = process.env.MQ_LOCAL ? undefined : JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')).remoteUrl;
const cacheDir = () => path.join(app.getPath('userData'), 'web-cache');

/** K uloženým datům smí jen naše stránka: přibalená/offline kopie (file://) nebo web z remoteUrl. */
function trusted(event: IpcMainInvokeEvent): boolean {
  const url = event.senderFrame?.url ?? '';
  return url.startsWith('file://') || (!!REMOTE && url.startsWith(REMOTE));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handle = (channel: string, fn: (event: IpcMainInvokeEvent, ...args: any[]) => unknown) =>
  ipcMain.handle(channel, (event, ...args) => {
    if (!trusted(event)) throw new Error('Nedůvěryhodná stránka nemá přístup k datům');
    return fn(event, ...args);
  });
let writes: Promise<unknown> = Promise.resolve();

function dataFile(name: string): string {
  if (!Object.hasOwn(FILES, name)) throw new Error(`Neznámý datový soubor: ${name}`);
  return path.join(app.getPath('userData'), FILES[name]);
}

async function readJson(file: string): Promise<string | null> {
  try {
    const text = await fs.readFile(file, 'utf8');
    JSON.parse(text);
    return text;
  } catch {
    return null;
  }
}

handle('data:load', async (_event, name: string) => {
  const file = dataFile(name);
  const main = await readJson(file);
  if (main !== null) return main;
  // Poškozený soubor odlož stranou, ať ho další uložení nepřepíše.
  await fs.rename(file, `${file}.corrupt-${Date.now()}`).catch(() => {});
  return readJson(`${file}.bak`);
});

handle('data:save', (_event, name: string, json: string) => {
  const file = dataFile(name);
  JSON.parse(json); // nesmysly na disk nepouštíme
  writes = writes
    .catch(() => {})
    .then(async () => {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(`${file}.tmp`, json, 'utf8');
      if ((await readJson(file)) !== null) await fs.copyFile(file, `${file}.bak`);
      await fs.rename(`${file}.tmp`, file);
    });
  return writes;
});

handle('file:export', async (_event, defaultName: string, text: string) => {
  const { canceled, filePath } = await dialog.showSaveDialog(win!, {
    defaultPath: path.join(app.getPath('documents'), path.basename(defaultName)),
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (canceled || !filePath) return null;
  await fs.writeFile(filePath, text, 'utf8');
  return filePath;
});

handle('file:import', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(win!, {
    properties: ['openFile'],
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (canceled || !filePaths[0]) return null;
  return fs.readFile(filePaths[0], 'utf8');
});

handle('data:folder', async () => {
  await fs.mkdir(app.getPath('userData'), { recursive: true });
  await shell.openPath(app.getPath('userData'));
  return app.getPath('userData');
});

function createWindow(): void {
  win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1000,
    minHeight: 680,
    backgroundColor: '#0d0f17',
    title: 'Maturita Quest 2027',
    icon: path.join(__dirname, '..', 'assets', 'icon.ico'),
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });
  win.once('ready-to-show', () => win?.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => event.preventDefault());
  void loadApp(win);
}

async function loadApp(target: BrowserWindow): Promise<void> {
  const offline = () => {
    const cached = path.join(cacheDir(), 'index.html');
    return target.loadFile(existsSync(cached) ? cached : path.join(__dirname, '..', 'dist', 'index.html'));
  };
  if (!REMOTE) return offline();
  try {
    // Časové razítko obejde mezipaměť, ať je hned vidět nový test po git push.
    const url = `${REMOTE}?t=${Date.now()}`;
    // Nejdřív ověřit, že web odpovídá OK (404 nebo výpadek GitHubu → offline verze, ne chybová stránka).
    const check = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!check.ok) throw new Error(`HTTP ${check.status}`);
    await target.loadURL(url);
    void saveOfflineCopy();
  } catch (error) {
    console.error('Web nedostupný, spouštím offline verzi', error);
    await offline();
  }
}

/** Stáhne index.html a soubory, na které odkazuje, do web-cache (pro spuštění bez internetu). */
async function saveOfflineCopy(): Promise<void> {
  try {
    const base = new URL('./', REMOTE);
    const html = await (await fetch(new URL('index.html', base))).text();
    const files = [...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((m) => m[1]);
    const temp = cacheDir() + '-new';
    await fs.rm(temp, { recursive: true, force: true });
    for (const file of files) {
      const res = await fetch(new URL(file, base));
      if (!res.ok) throw new Error(`${file}: ${res.status}`);
      const target = path.join(temp, file);
      if (!target.startsWith(temp)) throw new Error(`Podezřelá cesta: ${file}`);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, Buffer.from(await res.arrayBuffer()));
    }
    await fs.writeFile(path.join(temp, 'index.html'), html);
    await fs.rm(cacheDir(), { recursive: true, force: true });
    await fs.rename(temp, cacheDir());
  } catch (error) {
    console.error('Offline kopie se neuložila', error);
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore();
    win?.focus();
  });
  void app.whenReady().then(() => {
    // Skryté menu: drží zoom (Ctrl +/−/0), celou obrazovku (F11) a kopírování.
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        { role: 'editMenu' },
        {
          label: 'Zobrazení',
          submenu: [{ role: 'zoomIn' }, { role: 'zoomIn', accelerator: 'CommandOrControl+=', visible: false }, { role: 'zoomOut' }, { role: 'resetZoom' }, { role: 'togglefullscreen' }],
        },
      ]),
    );
    createWindow();
  });
  app.on('window-all-closed', () => {
    // Nejdřív dopiš rozpracované uložení, pak skonči.
    void writes.catch(() => {}).finally(() => app.quit());
  });
}
