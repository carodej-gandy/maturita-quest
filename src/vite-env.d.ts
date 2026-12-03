/// <reference types="vite/client" />

interface DesktopApi {
  load(name: 'progress' | 'content'): Promise<string | null>;
  save(name: 'progress' | 'content', json: string): Promise<void>;
  exportFile(defaultName: string, text: string): Promise<string | null>;
  importFile(): Promise<string | null>;
  openDataFolder(): Promise<string>;
}

interface Window {
  api?: DesktopApi;
}
