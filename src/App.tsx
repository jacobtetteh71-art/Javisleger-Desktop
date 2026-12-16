import { useEffect, useState } from 'react';
import { LedgerState, emptyLedger, newId, recordSale, Item } from './ledger';
import { loadLedger, saveLedger } from './bridge';
import { applyPalette, PaletteId } from './themes';
import { Shell, LayoutId, Section } from './layouts';

const PREFS_KEY = 'javisledger-desktop-prefs';

function readPrefs(): { layout: LayoutId; palette: PaletteId } {
  try {
    const p = JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? '{}');
    return { layout: p.layout ?? 'sidebar', palette: p.palette ?? 'noma' };
  } catch {
    return { layout: 'sidebar', palette: 'noma' };
  }
}

export default function App() {
  const [ledger, setLedger] = useState<LedgerState>(emptyLedger());
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState<Section>('dashboard');
  const [message, setMessage] = useState('');
  const [prefs, setPrefs] = useState(readPrefs);

  // Load the saved ledger once when the app starts.
  useEffect(() => {
    loadLedger()
      .then((l) => setLedger(l))
      .catch((e) => setMessage(`Could not load saved data: ${String(e)}`))
      .finally(() => setReady(true));
  }, []);

  // Save after every change, but only once the load has finished (so an empty
  // start-up state can never overwrite real data).
  useEffect(() => {
    if (!ready) return;
    saveLedger(ledger).catch((e) => setMessage(`Could not save: ${String(e)}`));
  }, [ledger, ready]);

  useEffect(() => {
    applyPalette(prefs.palette);
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs]);

  const addItem = (draft: Omit<Item, 'id'>) => {
    setLedger((l) => ({ ...l, items: [...l.items, { ...draft, id: newId() }] }));
    setMessage('Item added.');
  };

  // Returns an error message, or null when the sale was recorded.
  const sell = (itemId: string, qty: number): string | null => {
    const r = recordSale(ledger, itemId, qty, new Date().toISOString());
    if (r.error) return r.error;
    setLedger(r.state);
    setMessage('Sale recorded.');
    return null;
  };

  return (
    <Shell
      ledger={ledger}
      layout={prefs.layout}
      setLayout={(layout) => setPrefs((p) => ({ ...p, layout }))}
      palette={prefs.palette}
      setPalette={(palette) => setPrefs((p) => ({ ...p, palette }))}
      section={section}
      setSection={setSection}
      actions={{ addItem, sell }}
      message={message}
    />
  );
}
