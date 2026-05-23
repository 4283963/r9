import { Router, type Request, type Response } from 'express';
import { store } from '../repositories/store.js';
import { sseBus } from '../services/sse.js';
import type { Task, Record } from '../../shared/types.js';

const router = Router();

function genId(prefix: string) {
  return prefix + '-' + Math.random().toString(36).slice(2, 10);
}

router.get('/', (_req: Request, res: Response) => {
  res.json(store.listTasks());
});

router.get('/stream', (req: Request, res: Response) => {
  sseBus.register(res);
});

router.post('/', (req: Request, res: Response) => {
  const body = req.body as Partial<Task> & { sku?: string };
  const shelf = store.getShelf(body.shelfId ?? '');
  if (!shelf) return res.status(400).json({ error: 'Invalid shelfId' });
  const row = body.row ?? 0;
  const col = body.col ?? 0;
  const level = body.level ?? 0;
  const slot = store.findSlot(shelf.id, row, col, level);
  if (!slot) return res.status(400).json({ error: 'Slot not found' });

  const task: Task = {
    id: genId('task'),
    type: body.type === 'inbound' ? 'inbound' : 'outbound',
    shelfId: shelf.id,
    row,
    col,
    level,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  store.upsertTask(task);
  sseBus.broadcast('task.created', task);
  res.status(202).json(task);

  setTimeout(() => {
    task.status = 'running';
    store.upsertTask(task);
    sseBus.broadcast('task.updated', task);
  }, 100);

  setTimeout(() => {
    slot.heatCount += 1;
    if (task.type === 'outbound') {
      slot.occupied = false;
      slot.sku = undefined;
    } else {
      slot.occupied = true;
      slot.sku = body.sku ?? slot.sku ?? 'SKU-NEW';
    }
    store.upsertSlot(slot);
    task.status = 'done';
    store.upsertTask(task);
    const record: Record = {
      id: genId('rec'),
      taskId: task.id,
      slotId: slot.id,
      type: task.type,
      sku: slot.sku,
      createdAt: new Date().toISOString(),
    };
    store.upsertRecord(record);
    sseBus.broadcast('slot.updated', slot);
    sseBus.broadcast('record.created', record);
    sseBus.broadcast('task.updated', task);
  }, 1500);
});

export default router;
