import { Router, type Request, type Response } from 'express';
import { store } from '../repositories/store.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json(store.listRecords(300));
});

export default router;
