// Saves and loads the ledger. Inside the desktop app it uses the Rust side (a JSON file
// in the app's private data folder). In a normal browser, for development, it uses localStorage.
import { LedgerState, emptyLedger } from './ledger';

const BROWSER_KEY = 'javisledger-desktop-data';

function inTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

function parse(text: string | null): LedgerState {
  if (!text) return emptyLedger();
  const data = JSON.parse(text) as LedgerState;
  if (data.version !== 1 || !Array.isArray(data.items) || !Array.isArray(data.sales)) {
    throw new Error('Saved data is in an unknown format.');
  }
  return data;
}

export async function loadLedger(): Promise<LedgerState> {
  if (inTauri()) {
    const { invoke } = await import('@tauri-apps/api/core');
    return parse(await invoke<string>('load_ledger'));
  }
  return parse(window.localStorage.getItem(BROWSER_KEY));
}

export async function saveLedger(state: LedgerState): Promise<void> {
  const text = JSON.stringify(state);
  if (inTauri()) {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('save_ledger', { data: text });
    return;
  }
  window.localStorage.setItem(BROWSER_KEY, text);
}
