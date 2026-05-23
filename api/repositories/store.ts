import type { Shelf, Slot, Task, Record } from '../../shared/types.js';

export class Store {
  private static instance: Store;

  public shelves = new Map<string, Shelf>();
  public slots = new Map<string, Slot>();
  public tasks = new Map<string, Task>();
  public records = new Map<string, Record>();

  private constructor() {}

  static getInstance(): Store {
    if (!Store.instance) Store.instance = new Store();
    return Store.instance;
  }

  listShelves(): Shelf[] {
    return [...this.shelves.values()];
  }

  getShelf(id: string): Shelf | undefined {
    return this.shelves.get(id);
  }

  upsertShelf(shelf: Shelf): Shelf {
    this.shelves.set(shelf.id, shelf);
    return shelf;
  }

  deleteShelf(id: string): boolean {
    const existed = this.shelves.delete(id);
    if (existed) {
      for (const [slotId, slot] of this.slots) {
        if (slot.shelfId === id) this.slots.delete(slotId);
      }
    }
    return existed;
  }

  listSlots(shelfId?: string): Slot[] {
    const all = [...this.slots.values()];
    if (!shelfId) return all;
    return all.filter((s) => s.shelfId === shelfId);
  }

  findSlot(shelfId: string, row: number, col: number, level: number): Slot | undefined {
    return [...this.slots.values()].find(
      (s) => s.shelfId === shelfId && s.row === row && s.col === col && s.level === level,
    );
  }

  getSlot(id: string): Slot | undefined {
    return this.slots.get(id);
  }

  upsertSlot(slot: Slot): Slot {
    this.slots.set(slot.id, slot);
    return slot;
  }

  listTasks(): Task[] {
    return [...this.tasks.values()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  getTask(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  upsertTask(task: Task): Task {
    this.tasks.set(task.id, task);
    return task;
  }

  listRecords(limit = 200): Record[] {
    return [...this.records.values()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }

  upsertRecord(record: Record): Record {
    this.records.set(record.id, record);
    return record;
  }
}

export const store = Store.getInstance();
