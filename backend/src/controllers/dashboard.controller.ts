import { Request, Response } from 'express';

import {
  getDashboardStats
} from '../services/dashboard.service';

export async function dashboardStats(
  req: Request,
  res: Response
) {
  const isDemo = req.query.demo === 'true';

  const stats = await getDashboardStats(isDemo);

  res.json({
    success: true,
    mode: isDemo ? 'demo' : 'live',
    data: stats
  });
}