import { Router } from 'express';

import {
  getISTDateTime,
  isBeforeCutoff,
  ORDER_CUTOFF,
  APP_TIMEZONE
} from '../utils/time';

const router = Router();

router.get('/status', (_req, res) => {
  const now = new Date();

  const dateTime = getISTDateTime(now);

  res.json({
    success: true,
    data: {
      currentDate: dateTime.date,
      currentTime: dateTime.time,
      serverTime: now.toISOString(),
      timezone: APP_TIMEZONE,
      cutoff: ORDER_CUTOFF,
      orderingOpen: isBeforeCutoff(now)
    }
  });
});

export default router;