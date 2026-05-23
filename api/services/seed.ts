import { store } from '../repositories/store.js';
import type { Shelf, Slot } from '../../shared/types.js';

const randomSku = () => 'SKU-' + Math.random().toString(36).slice(2, 8).toUpperCase();

const seedShelf: Shelf = {
  id: 'shelf-1',
  name: 'A 区主货架',
  rows: 2,
  columns: 10,
  levels: 4,
  position: { x: 0, z: 0 },
};

export function seed() {
  if (store.shelves.has(seedShelf.id)) return;
  store.upsertShelf(seedShelf);

  for (let row = 0; row < seedShelf.rows; row++) {
    for (let col = 0; col < seedShelf.columns; col++) {
      for (let level = 0; level < seedShelf.levels; level++) {
        const occupied = Math.random() < 0.65;
        const slot: Slot = {
          id: `${seedShelf.id}-${row}-${col}-${level}`,
          shelfId: seedShelf.id,
          row,
          col,
          level,
          occupied,
          sku: occupied ? randomSku() : undefined,
          heatCount: Math.floor(Math.random() * 30),
        };
        store.upsertSlot(slot);
      }
    }
  }
}
