import { Request, Response } from 'express';

import {
  orderSchema,
  demoOrderSchema
} from '../validators/order.validator';

import {
  createOrder,
  getTodayOrders
} from '../services/order.service';

import { getDemoDateTime } from '../utils/time';

export async function placeOrder(
  req: Request,
  res: Response
) {
  const requestTime = new Date();

  const validation = orderSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: 'Invalid order details',
      errors: validation.error.issues
    });

    return;
  }

  const order = await createOrder(
    validation.data,
    requestTime,
    false
  );

  if (!order) {
    res.status(404).json({
      success: false,
      message: 'Office not found'
    });

    return;
  }

  const accepted = order.status === 'ACCEPTED';

  res.status(accepted ? 201 : 409).json({
    success: accepted,
    message: accepted
      ? 'Lunch order accepted successfully'
      : order.rejectionReason,
    data: order
  });
}

export async function placeDemoOrder(
  req: Request,
  res: Response
) {
  const validation =
    demoOrderSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: 'Invalid demo order',
      errors: validation.error.issues
    });

    return;
  }

  const { simulatedTime, ...input } = validation.data;

  const order = await createOrder(
    input,
    getDemoDateTime(simulatedTime),
    true
  );

  if (!order) {
    res.status(404).json({
      success: false,
      message: 'Office not found'
    });

    return;
  }

  const accepted = order.status === 'ACCEPTED';

  res.status(accepted ? 201 : 409).json({
    success: accepted,
    message: accepted
      ? 'Demo order accepted'
      : order.rejectionReason,
    data: order
  });
}

export async function listTodayOrders(
  req: Request,
  res: Response
) {
  const isDemo = req.query.demo === 'true';

  const orders = await getTodayOrders(isDemo);

  res.json({
    success: true,
    mode: isDemo ? 'demo' : 'live',
    data: orders
  });
}