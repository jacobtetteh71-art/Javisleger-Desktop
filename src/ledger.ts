// Pure business rules for the desktop ledger. No browser or Tauri code here,
// so these rules can be tested on their own.

export type Item = {
  id: string;
  name: string;
  sku: string;
  qty: number;   // stock on hand, whole units
  cost: number;  // cost per unit (GH₵)
  price: number; // selling price per unit (GH₵)
  low: number;   // low-stock alert level
};

export type Sale = {
  id: string;
  itemId: string;
  qty: number;
  total: number; // GH₵, rounded to pesewas
  at: string;    // ISO time
};

export type LedgerState = {
  version: 1;
  items: Item[];
  sales: Sale[];
};

export const emptyLedger = (): LedgerState => ({ version: 1, items: [], sales: [] });

// A new id that is unlikely to repeat (time plus randomness).
export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Changes stock by delta but never below zero. Returns how much really changed.
export function adjustStock(item: Item, delta: number): { item: Item; applied: number } {
  const next = Math.max(0, item.qty + delta);
  return { item: { ...item, qty: next }, applied: next - item.qty };
}

export function isLow(item: Item): boolean {
  return item.qty <= item.low;
}

export function stockValue(items: Item[]): number {
  return Math.round(items.reduce((sum, i) => sum + i.qty * i.cost, 0) * 100) / 100;
}

export function lineTotal(price: number, qty: number): number {
  return Math.round(price * qty * 100) / 100;
}

// Records a sale. Returns the new state, or an error message and the unchanged state.
export function recordSale(
  state: LedgerState,
  itemId: string,
  qty: number,
  at: string,
): { state: LedgerState; error?: string } {
  if (!Number.isInteger(qty) || qty <= 0) {
    return { state, error: 'Quantity must be a whole number above 0.' };
  }
  const item = state.items.find((i) => i.id === itemId);
  if (!item) return { state, error: 'Choose an item to sell.' };
  if (qty > item.qty) return { state, error: `Only ${item.qty} in stock.` };

  const updated = adjustStock(item, -qty).item;
  const sale: Sale = { id: newId(), itemId, qty, total: lineTotal(item.price, qty), at };
  return {
    state: {
      ...state,
      items: state.items.map((i) => (i.id === itemId ? updated : i)),
      sales: [sale, ...state.sales],
    },
  };
}
