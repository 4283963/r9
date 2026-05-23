export type Vec2 = { x: number; z: number };

export interface Shelf {
  id: string;
  name: string;
  rows: number;
  columns: number;
  levels: number;
  position: Vec2;
}

export interface Slot {
  id: string;
  shelfId: string;
  row: number;
  col: number;
  level: number;
  occupied: boolean;
  sku?: string;
  heatCount: number;
}

export type TaskType = 'inbound' | 'outbound';
export type TaskStatus = 'pending' | 'running' | 'done' | 'failed';

export interface Task {
  id: string;
  type: TaskType;
  shelfId: string;
  row: number;
  col: number;
  level: number;
  status: TaskStatus;
  createdAt: string;
}

export interface Record {
  id: string;
  taskId: string;
  slotId: string;
  type: TaskType;
  sku?: string;
  createdAt: string;
}

export type AlertLevel = 'warning' | 'critical';

export interface Alert {
  id: string;
  slotId: string;
  shelfId: string;
  row: number;
  col: number;
  slotLevel: number;
  severity: AlertLevel;
  message: string;
  weightOffset: number;
  resolved: boolean;
  createdAt: string;
}

export interface SseMessage {
  event: 'task.created' | 'task.updated' | 'shelf.updated' | 'slot.updated' | 'record.created' | 'alert.created' | 'alert.resolved';
  data: unknown;
}

export const SLOT_SIZE = { x: 1.2, y: 1.2, z: 1.2 };
export const SLOT_GAP = 0.1;
