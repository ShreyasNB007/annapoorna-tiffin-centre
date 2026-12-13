import { Router } from 'express';

import {
  placeDemoOrder
} from '../controllers/order.controller';

import {
  resetDemoData
} from '../services/demo.service';

const router = Router();

router.post('/orders', placeDemoOrder);

router.post('/reset', async (_req, res) => {
  const result = await resetDemoData();

  res.json({
    success: true,
    ...result
  });
});

export default router;