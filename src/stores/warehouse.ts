import { create } from 'zustand'
import type { Shelf, Slot, Task, Record } from '@shared/types'

export type StackerPhase =
  | 'move-x'
  | 'move-z'
  | 'move-y'
  | 'return-y'
  | 'return-z'
  | 'return-x'

export interface ActivePick {
  taskId: string
  slotId: string
  phase: StackerPhase
  startAt: number
  target: { x: number; y: number; z: number }
  origin: { x: number; y: number; z: number }
  stackerPos: { x: number; y: number; z: number }
}

interface WarehouseState {
  shelves: Shelf[]
  slots: Slot[]
  tasks: Task[]
  records: Record[]
  logs: { id: string; text: string; type: 'info' | 'success' | 'warn'; time: string }[]
  heatMode: boolean
  selectedSlotId: string | null
  activePick: ActivePick | null
  setHeatMode: (v: boolean) => void
  setSelectedSlot: (id: string | null) => void
  setShelves: (s: Shelf[]) => void
  setSlots: (s: Slot[]) => void
  updateSlot: (s: Slot) => void
  addTask: (t: Task) => void
  updateTask: (t: Task) => void
  addRecord: (r: Record) => void
  log: (text: string, type?: 'info' | 'success' | 'warn') => void
  startPick: (pick: ActivePick) => void
  finishPick: () => void
}

export const useWarehouse = create<WarehouseState>((set) => ({
  shelves: [],
  slots: [],
  tasks: [],
  records: [],
  logs: [],
  heatMode: true,
  selectedSlotId: null,
  activePick: null,
  setHeatMode: (v) => set({ heatMode: v }),
  setSelectedSlot: (id) => set({ selectedSlotId: id }),
  setShelves: (shelves) => set({ shelves }),
  setSlots: (slots) => set({ slots }),
  updateSlot: (slot) =>
    set((state) => ({
      slots: state.slots.map((s) => (s.id === slot.id ? slot : s)),
    })),
  addTask: (task) =>
    set((state) => ({ tasks: [task, ...state.tasks].slice(0, 50) })),
  updateTask: (task) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === task.id ? task : t)),
    })),
  addRecord: (record) =>
    set((state) => ({ records: [record, ...state.records].slice(0, 50) })),
  log: (text, type = 'info') =>
    set((state) => ({
      logs: [
        { id: Math.random().toString(36).slice(2), text, type, time: new Date().toLocaleTimeString() },
        ...state.logs,
      ].slice(0, 50),
    })),
  startPick: (pick) => set({ activePick: pick }),
  finishPick: () => set({ activePick: null }),
}))
