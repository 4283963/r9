import { Router, type Request, type Response } from 'express';
import { store } from '../repositories/store.js';
import type { Shelf } from '../../shared/types.js';

const router = Router();

function genId(prefix: string) {
  return prefix + '-' + Math.random().toString(36).slice(2, 10);
}

router.get('/', (_req: Request, res: Response) => {
  res.json(store.listShelves());
});

router.post('/', (req: Request, res: Response) => {
  const body = req.body as Partial<Shelf>;
  const shelf: Shelf = {
    id: body.id ?? genId('shelf'),
    name: body.name ?? '新货架',
    rows: Math.max(1, body.rows ?? 4),
    columns: Math.max(1, body.columns ?? 10),
    levels: Math.max(1, body.levels ?? 4),
    position: body.position ?? { x: 0, z: 0 },
  };
  store.upsertShelf(shelf);
  res.status(201).json(shelf);
});

router.put('/:id', (req: Request, res: Response) => {
  const existing = store.getShelf(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Shelf not found' });
  const updated: Shelf = { ...existing, ...req.body, id: existing.id };
  store.upsertShelf(updated);
  res.json(updated);
});

router.delete('/:id', (req: Request, res: Response) => {
  const ok = store.deleteShelf(req.params.id);
  res.status(ok ? 204 : 404).end();
});

export default router;
