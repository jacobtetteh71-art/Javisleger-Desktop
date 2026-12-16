// Three layouts for the same content. The user picks one from the layout switcher.
import { useState, type FormEvent } from 'react';
import { Item, LedgerState, isLow, stockValue } from './ledger';
import { PALETTES, PaletteId } from './themes';

export type LayoutId = 'sidebar' | 'topbar' | 'tiles';
export type Section = 'dashboard' | 'inventory' | 'sales';

const LAYOUTS: { id: LayoutId; name: string }[] = [
  { id: 'sidebar', name: 'Sidebar' },
  { id: 'topbar', name: 'Top bar' },
  { id: 'tiles', name: 'Tiles' },
];
const SECTIONS: { id: Section; name: string }[] = [
  { id: 'dashboard', name: 'Dashboard' },
  { id: 'inventory', name: 'Inventory' },
  { id: 'sales', name: 'Sales' },
];

export type Actions = {
  addItem: (draft: Omit<Item, 'id'>) => void;
  sell: (itemId: string, qty: number) => string | null;
};

export type ShellProps = {
  ledger: LedgerState;
  layout: LayoutId;
  setLayout: (l: LayoutId) => void;
  palette: PaletteId;
  setPalette: (p: PaletteId) => void;
  section: Section;
  setSection: (s: Section) => void;
  actions: Actions;
  message: string;
};

export function Shell(props: ShellProps) {
  const { layout, section, setSection, message } = props;
  const nav = (
    <nav className={layout === 'sidebar' ? 'nav-side' : 'nav-top'} aria-label="Sections">
      {layout === 'sidebar' && <div className="brand">JavisLedger</div>}
      {SECTIONS.map((s) => (
        <button
          key={s.id}
          className={`nav-item${section === s.id ? ' active' : ''}`}
          onClick={() => setSection(s.id)}
        >
          {s.name}
        </button>
      ))}
    </nav>
  );

  return (
    <div className={`app layout-${layout}`}>
      {layout === 'topbar' && (
        <header className="topbar">
          <div className="brand">JavisLedger</div>
          {nav}
          <Switchers {...props} />
        </header>
      )}
      {layout === 'sidebar' && (
        <aside className="sidebar">
          {nav}
          <Switchers {...props} />
        </aside>
      )}
      <main className="main">
        {layout === 'tiles' && (
          <div className="tile-bar">
            <div className="brand">JavisLedger</div>
            <Switchers {...props} />
          </div>
        )}
        {layout === 'tiles' && section === 'dashboard' && <Tiles ledger={props.ledger} onOpen={setSection} />}
        {message && <div className="notice" role="status">{message}</div>}
        {section === 'dashboard' && layout !== 'tiles' && <Dashboard ledger={props.ledger} />}
        {section === 'inventory' && <Inventory ledger={props.ledger} actions={props.actions} />}
        {section === 'sales' && <Sales ledger={props.ledger} actions={props.actions} />}
      </main>
    </div>
  );
}

function Switchers({ layout, setLayout, palette, setPalette }: ShellProps) {
  return (
    <div className="switchers">
      <label>
        Layout
        <select value={layout} onChange={(e) => setLayout(e.target.value as LayoutId)}>
          {LAYOUTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      <label>
        Colours
        <select value={palette} onChange={(e) => setPalette(e.target.value as PaletteId)}>
          {(Object.keys(PALETTES) as PaletteId[]).map((p) => (
            <option key={p} value={p}>{PALETTES[p].name}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="card metric">
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
    </div>
  );
}

function Summary({ ledger }: { ledger: LedgerState }) {
  const low = ledger.items.filter(isLow);
  return (
    <div className="metrics">
      <Metric label="Items" value={String(ledger.items.length)} />
      <Metric label="Stock value (cost)" value={`GH₵ ${stockValue(ledger.items).toLocaleString('en-GH')}`} />
      <Metric label="Low stock" value={String(low.length)} />
      <Metric label="Sales recorded" value={String(ledger.sales.length)} />
    </div>
  );
}

function Dashboard({ ledger }: { ledger: LedgerState }) {
  const low = ledger.items.filter(isLow);
  return (
    <section>
      <h1>Dashboard</h1>
      <Summary ledger={ledger} />
      <div className="card">
        <h2>Low stock</h2>
        {low.length === 0 ? <p className="muted">Nothing is running low.</p> : (
          <ul className="list">
            {low.map((i) => <li key={i.id}>{i.name} <span className="muted">({i.qty} left)</span></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}

function Tiles({ ledger, onOpen }: { ledger: LedgerState; onOpen: (s: Section) => void }) {
  const low = ledger.items.filter(isLow).length;
  return (
    <section className="tiles">
      <button className="tile" onClick={() => onOpen('inventory')}>
        <span className="tile-title">Inventory</span>
        <span className="muted">{ledger.items.length} items, {low} low</span>
      </button>
      <button className="tile" onClick={() => onOpen('sales')}>
        <span className="tile-title">Sales</span>
        <span className="muted">{ledger.sales.length} recorded</span>
      </button>
      <div className="tile tile-wide">
        <span className="tile-title">Stock value (cost)</span>
        <span className="metric-value">GH₵ {stockValue(ledger.items).toLocaleString('en-GH')}</span>
      </div>
    </section>
  );
}

function Inventory({ ledger, actions }: { ledger: LedgerState; actions: Actions }) {
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState({ name: '', sku: '', qty: '0', cost: '0', price: '0', low: '2' });
  const [error, setError] = useState('');

  const q = query.trim().toLowerCase();
  const rows = ledger.items.filter((i) => !q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q));

  const add = (e: FormEvent) => {
    e.preventDefault();
    const qty = Number(draft.qty), cost = Number(draft.cost), price = Number(draft.price), low = Number(draft.low);
    if (!draft.name.trim()) return setError('Enter an item name.');
    if (![qty, cost, price, low].every((n) => Number.isFinite(n) && n >= 0)) return setError('Numbers must be 0 or more.');
    if (!Number.isInteger(qty) || !Number.isInteger(low)) return setError('Quantity and alert level must be whole numbers.');
    actions.addItem({ name: draft.name.trim(), sku: draft.sku.trim(), qty, cost, price, low });
    setDraft({ name: '', sku: '', qty: '0', cost: '0', price: '0', low: '2' });
    setError('');
  };

  return (
    <section>
      <h1>Inventory</h1>
      <div className="toolbar">
        <input className="input" type="search" placeholder="Search name or SKU" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Item</th><th>SKU</th><th className="num">Stock</th><th className="num">Cost</th><th className="num">Price</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="muted">No items match.</td></tr>}
            {rows.map((i) => (
              <tr key={i.id}>
                <td>{i.name}{isLow(i) && <span className="badge">Low</span>}</td>
                <td>{i.sku}</td>
                <td className="num">{i.qty}</td>
                <td className="num">{i.cost.toFixed(2)}</td>
                <td className="num">{i.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="card form" onSubmit={add}>
        <h2>Add item</h2>
        <div className="grid">
          <label>Name<input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
          <label>SKU<input className="input" value={draft.sku} onChange={(e) => setDraft({ ...draft, sku: e.target.value })} /></label>
          <label>Stock<input className="input" inputMode="numeric" value={draft.qty} onChange={(e) => setDraft({ ...draft, qty: e.target.value })} /></label>
          <label>Cost (GH₵)<input className="input" inputMode="decimal" value={draft.cost} onChange={(e) => setDraft({ ...draft, cost: e.target.value })} /></label>
          <label>Price (GH₵)<input className="input" inputMode="decimal" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></label>
          <label>Low alert at<input className="input" inputMode="numeric" value={draft.low} onChange={(e) => setDraft({ ...draft, low: e.target.value })} /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-accent" type="submit">Add item</button>
      </form>
    </section>
  );
}

function Sales({ ledger, actions }: { ledger: LedgerState; actions: Actions }) {
  const [itemId, setItemId] = useState('');
  const [qty, setQty] = useState('1');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(qty);
    const problem = actions.sell(itemId, n);
    setError(problem ?? '');
    if (!problem) setQty('1');
  };

  const nameOf = (id: string) => ledger.items.find((i) => i.id === id)?.name ?? 'Removed item';

  return (
    <section>
      <h1>Sales</h1>
      <form className="card form" onSubmit={submit}>
        <h2>Record a sale</h2>
        <div className="grid">
          <label>Item
            <select className="input" value={itemId} onChange={(e) => setItemId(e.target.value)}>
              <option value="">Choose an item</option>
              {ledger.items.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.qty} in stock)</option>)}
            </select>
          </label>
          <label>Quantity<input className="input" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-accent" type="submit">Record sale</button>
      </form>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>When</th><th>Item</th><th className="num">Qty</th><th className="num">Total (GH₵)</th></tr></thead>
          <tbody>
            {ledger.sales.length === 0 && <tr><td colSpan={4} className="muted">No sales yet.</td></tr>}
            {ledger.sales.slice(0, 50).map((s) => (
              <tr key={s.id}>
                <td>{new Date(s.at).toLocaleString('en-GH')}</td>
                <td>{nameOf(s.itemId)}</td>
                <td className="num">{s.qty}</td>
                <td className="num">{s.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
