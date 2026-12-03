// Primárně soubor na disku (Electron IPC), záloha v localStorage. V prohlížeči jen localStorage.
type Name = 'progress' | 'content';

const key = (name: Name) => `maturita-quest:${name}`;
/** Nastaveno, dokud poslední zápis na disk nedoběhl (pád, chyba disku). */
const unsavedKey = (name: Name) => `${key(name)}:unsaved`;

function parse<T>(text: string | null | undefined): T | null {
  if (!text) return null;
  try {
    const value = JSON.parse(text);
    return value && typeof value === 'object' ? (value as T) : null;
  } catch {
    return null;
  }
}

export async function loadData<T extends { updatedAt: number }>(name: Name): Promise<T | null> {
  const local = parse<T>(localStorage.getItem(key(name)));
  let disk: T | null = null;
  try {
    disk = parse<T>(await window.api?.load(name));
  } catch (error) {
    console.error('Čtení z disku selhalo', error);
  }
  // Soubor má přednost (dá se tak obnovit ze zálohy); localStorage jen když se do něj nepodařilo zapsat.
  if (disk && local && localStorage.getItem(unsavedKey(name)) && (local.updatedAt ?? 0) > (disk.updatedAt ?? 0)) return local;
  return disk ?? local;
}

let writeNumber = 0;

export function saveData(name: Name, value: object): void {
  const json = JSON.stringify(value);
  const stamp = `${Date.now()}-${++writeNumber}`;
  try {
    localStorage.setItem(key(name), json);
    if (window.api) localStorage.setItem(unsavedKey(name), stamp);
  } catch (error) {
    console.error('Záloha do localStorage selhala', error);
  }
  window.api
    ?.save(name, json)
    .then(() => {
      if (localStorage.getItem(unsavedKey(name)) === stamp) localStorage.removeItem(unsavedKey(name));
    })
    .catch((error) => console.error('Zápis na disk selhal', error));
}

/** Uloží text do souboru; vrátí false, když to uživatel zrušil. */
export async function exportText(fileName: string, text: string): Promise<boolean> {
  if (window.api) return (await window.api.exportFile(fileName, text)) !== null;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
  return true;
}

export async function importText(): Promise<string | null> {
  if (window.api) return window.api.importFile();
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => resolve(input.files?.[0] ? input.files[0].text() : null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}
