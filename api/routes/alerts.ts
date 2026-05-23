import { Router, type Request, type Response } from 'express';
import { store } from '../repositories/store.js';
import { sseBus } from '../services/sse.js';
import type { Alert } from '../../shared/types.js';

const router = Router();

function genId(prefix: string) {
  return prefix + '-' + Math.random().toString(36).slice(2, 10);
}

router.post('/', (req: Request, res: Response) => {
  const body = req.body as Partial<Alert> & { shelfId?: string; row?: number; col?: number; slotLevel?: number };
  const shelfId = body.shelfId ?? 'shelf-1';
  const row = body.row ?? 0;
  const col = body.col ?? 0;
  const slotLevel = body.slotLevel ?? 0;

  const slot = store.findSlot(shelfId, row, col, slotLevel);
  if (!slot) return res.status(400).json({ error: 'Slot not found' });

  const alert: Alert = {
    id: genId('alert'),
    slotId: slot.id,
    shelfId,
    row,
    col,
    slotLevel,
    severity: body.severity === 'critical' ? 'critical' : 'warning',
    message: body.message ?? (body.severity === 'critical' ? '货物严重倾斜，即将倒塌！' : '货位重量偏移异常'),
    weightOffset: body.weightOffset ?? Math.random() * 20 + 5,
    resolved: false,
    createdAt: new Date().toISOString(),
  };

  store.alerts.set(alert.id, alert);
  sseBus.broadcast('alert.created', alert);
  res.status(201).json(alert);
});

router.get('/', (_req: Request, res: Response) => {
  res.json([...store.alerts.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  ));
});

router.post('/:id/resolve', (req: Request, res: Response) => {
  const alert = store.alerts.get(req.params.id);
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  alert.resolved = true;
  store.alerts.set(alert.id, alert);
  sseBus.broadcast('alert.resolved', alert);
  res.json(alert);
});

router.post('/simulate', (_req: Request, res: Response) => {
  const shelves = store.listShelves();
  if (shelves.length === 0) return res.status(400).json({ error: 'No shelves' });
  const shelf = shelves[0];
  const row = Math.floor(Math.random() * shelf.rows);
  const col = Math.floor(Math.random() * shelf.columns);
  const slotLevel = Math.floor(Math.random() * shelf.levels);
  const slot = store.findSlot(shelf.id, row, col, slotLevel);
  if (!slot) return res.status(400).json({ error: 'Slot not found' });

  const severity = Math.random() < 0.3 ? 'critical' : 'warning';
  const alert: Alert = {
    id: genId('alert'),
    slotId: slot.id,
    shelfId: shelf.id,
    row,
    col,
    slotLevel,
    severity,
    message: severity === 'critical' ? '货物严重倾斜，即将倒塌！' : '货位重量偏移异常',
    weightOffset: Math.random() * 25 + 5,
    resolved: false,
    createdAt: new Date().toISOString(),
  };

  store.alerts.set(alert.id, alert);
  sseBus.broadcast('alert.created', alert);
  res.status(201).json(alert);
});

export default router;
