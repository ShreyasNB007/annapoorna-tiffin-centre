import { Request, Response } from 'express';

import {
  getKitchenTotals
} from '../services/kitchen.service';

export async function listKitchenTotals(
  req: Request,
  res: Response
) {
  const isDemo = req.query.demo === 'true';

  const kitchens = await getKitchenTotals(isDemo);

  res.json({
    success: true,
    mode: isDemo ? 'demo' : 'live',
    data: kitchens
  });
}