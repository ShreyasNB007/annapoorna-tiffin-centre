import pool from '../config/database';

import {
  ResultSetHeader,
  RowDataPacket
} from 'mysql2';

import { OrderInput } from '../validators/order.validator';

import { getOfficeById } from './office.service';

import {
  getISTDateTime,
  isBeforeCutoff,
  toMySQLDateTime,
  getTodayIST
} from '../utils/time';

export async function createOrder(
  input: OrderInput,
  orderTime: Date = new Date(),
  isDemo: boolean = false
) {
  const office = await getOfficeById(input.officeId);

  if (!office) {
    return null;
  }

  const accepted = isBeforeCutoff(orderTime);

  const status = accepted
    ? 'ACCEPTED'
    : 'REJECTED_LATE';

  const rejectionReason = accepted
    ? null
    : 'Order rejected: 10:00 AM IST cutoff has passed';

  const orderDate = getISTDateTime(orderTime).date;

  const [result] = await pool.execute<ResultSetHeader>(`
    INSERT INTO orders (
      office_id,
      kitchen_id,
      veg_quantity,
      non_veg_quantity,
      order_date,
      ordered_at,
      status,
      is_demo,
      rejection_reason
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    input.officeId,
    office.kitchenId,
    input.vegQuantity,
    input.nonVegQuantity,
    orderDate,
    toMySQLDateTime(orderTime),
    status,
    isDemo,
    rejectionReason
  ]);

  return {
    orderId: result.insertId,
    officeId: input.officeId,
    officeName: office.officeName,
    kitchenId: office.kitchenId,
    vegQuantity: input.vegQuantity,
    nonVegQuantity: input.nonVegQuantity,
    totalBoxes:
      input.vegQuantity + input.nonVegQuantity,
    orderDate,
    orderedAt: orderTime.toISOString(),
    status,
    isDemo,
    rejectionReason
  };
}

export async function getTodayOrders(
  isDemo: boolean = false
) {
  const [rows] = await pool.execute<RowDataPacket[]>(`
    SELECT
      o.order_id AS orderId,
      f.office_name AS officeName,
      k.kitchen_name AS kitchenName,
      o.veg_quantity AS vegQuantity,
      o.non_veg_quantity AS nonVegQuantity,
      (o.veg_quantity + o.non_veg_quantity)
        AS totalBoxes,
      o.order_date AS orderDate,
      CONCAT(
        DATE_FORMAT(
          o.ordered_at,
          '%Y-%m-%dT%H:%i:%s'
        ), 'Z'
      ) AS orderedAt,
      o.status,
      o.rejection_reason AS rejectionReason
    FROM orders o
    JOIN offices f
      ON o.office_id = f.office_id
    JOIN kitchens k
      ON o.kitchen_id = k.kitchen_id
    WHERE o.order_date = ?
      AND o.is_demo = ?
    ORDER BY o.ordered_at DESC
  `, [getTodayIST(), isDemo]);

  return rows;
}