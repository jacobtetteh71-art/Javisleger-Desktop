import { describe, it, expect } from 'vitest';
import { adjustStock, isLow, stockValue, lineTotal, recordSale, emptyLedger, Item, LedgerState } from './ledger';

const soap: Item = { id: 'a', name: 'Soap bar', sku: 'SOAP', qty: 10, cost: 4, price: 6, low: 3 };

function stateWith(items: Item[]): LedgerState {
  return { ...emptyLedger(), items };
}

describe('stock', () => {
  it('reduces stock and reports the real change', () => {
    const r = adjustStock(soap, -4);
    expect(r.item.qty).toBe(6);
    expect(r.applied).toBe(-4);
  });
  it('never goes below zero, and reports only what really changed', () => {
    const r = adjustStock({ ...soap, qty: 2 }, -5);
    expect(r.item.qty).toBe(0);
    expect(r.applied).toBe(-2);
  });
  it('flags low stock at the alert level and below', () => {
    expect(isLow({ ...soap, qty: 3 })).toBe(true);
    expect(isLow({ ...soap, qty: 4 })).toBe(false);
  });
  it('values stock at cost', () => {
    expect(stockValue([soap, { ...soap, id: 'b', qty: 5, cost: 2.5 }])).toBe(40 + 12.5);
  });
});

describe('sales', () => {
  it('rounds the line total to pesewas', () => {
    expect(lineTotal(0.1, 3)).toBe(0.3);
    expect(lineTotal(6, 2)).toBe(12);
  });
  it('records a sale, takes stock out, and newest sale comes first', () => {
    const first = recordSale(stateWith([soap]), 'a', 2, '2026-12-01T10:00:00Z');
    const second = recordSale(first.state, 'a', 1, '2026-12-01T11:00:00Z');
    expect(second.error).toBeUndefined();
    expect(second.state.items[0].qty).toBe(7);
    expect(second.state.sales[0].qty).toBe(1);
    expect(second.state.sales[1].total).toBe(12);
  });
  it('refuses a sale larger than the stock and leaves the state unchanged', () => {
    const before = stateWith([soap]);
    const r = recordSale(before, 'a', 11, '2026-12-01T10:00:00Z');
    expect(r.error).toBe('Only 10 in stock.');
    expect(r.state).toBe(before);
  });
  it('refuses fractional and zero quantities', () => {
    expect(recordSale(stateWith([soap]), 'a', 1.5, 'x').error).toBeDefined();
    expect(recordSale(stateWith([soap]), 'a', 0, 'x').error).toBeDefined();
  });
  it('refuses an unknown item', () => {
    expect(recordSale(stateWith([soap]), 'nope', 1, 'x').error).toBe('Choose an item to sell.');
  });
});
