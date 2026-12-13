import pool from '../config/database';

import {
  getTodayIST,
  getDemoDateTime,
  toMySQLDateTime,
  isBeforeCutoff
} from '../utils/time';

export async function resetDemoData() {
  const connection = await pool.getConnection();

  const sampleOrders = [
    {
      officeId: 1,
      veg: 40,
      nonVeg: 20,
      time: '09:12'
    },
    {
      officeId: 2,
      veg: 15,
      nonVeg: 0,
      time: '09:58'
    },
    {
      officeId: 3,
      veg: 0,
      nonVeg: 10,
      time: '10:04'
    },
    {
      officeId: 4,
      veg: 30,
      nonVeg: 0,
      time: '08:40'
    }
  ];

  try {
    await connection.beginTransaction();

    const today = getTodayIST();

    await connection.execute(`
      DELETE FROM orders
      WHERE is_demo = TRUE
        AND order_date = ?
    `, [today]);

    for (const order of sampleOrders) {
      const date = getDemoDateTime(order.time);

      const accepted = isBeforeCutoff(date);

      await connection.execute(`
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
        SELECT
          office_id,
          kitchen_id,
          ?, ?, ?, ?, ?, TRUE, ?
        FROM offices
        WHERE office_id = ?
      `, [
        order.veg,
        order.nonVeg,
        today,
        toMySQLDateTime(date),
        accepted ? 'ACCEPTED' : 'REJECTED_LATE',
        accepted
          ? null
          : 'Order rejected: 10 AM IST cutoff',
        order.officeId
      ]);
    }

    await connection.commit();

    return {
      message: 'Demo data reset successfully'
    };

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
}