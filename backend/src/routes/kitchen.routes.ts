import { Router } from 'express';

import {
  listKitchenTotals
} from '../controllers/kitchen.controller';

const router = Router();

router.get('/totals', listKitchenTotals);

export default router;