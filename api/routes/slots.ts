import { Router, type Request, type Response } from 'express';
import { store } from '../repositories/store.js';

const router = Router();

router.get('/:shelfId/slots', (req: Request, res: Response) => {
  res.json(store.listSlots(req.params.shelfId));
});

router.patch('/slots/:id', (req: Request, res: Response) => {
  const slot = store.getSlot(req.params.id);
  if (!slot) return res.status(404).json({ error: 'Slot not found' });
  const updated = { ...slot, ...req.body, id: slot.id };
  store.upsertSlot(updated);
  res.json(updated);
});

export default router;
