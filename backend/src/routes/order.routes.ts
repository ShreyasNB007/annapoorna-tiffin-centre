import { Router } from 'express';

import {
  placeOrder,
  listTodayOrders
} from '../controllers/order.controller';

const router = Router();

router.post('/', placeOrder);

router.get('/today', listTodayOrders);

export default router;