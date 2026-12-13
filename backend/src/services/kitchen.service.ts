import pool from '../config/database';
import { RowDataPacket } from 'mysql2';
import { getTodayIST } from '../utils/time';

export async function getKitchenTotals(
  isDemo: boolean = false
) {
  const [rows] = await pool.execute<RowDataPacket[]>(`
    SELECT
      k.kitchen_id AS kitchenId,
      k.kitchen_name AS kitchenName,
      k.location,

      COALESCE(SUM(o.veg_quantity), 0)
        AS totalVeg,

      COALESCE(SUM(o.non_veg_quantity), 0)
        AS totalNonVeg,

      COALESCE(
        SUM(o.veg_quantity + o.non_veg_quantity),
        0
      ) AS totalBoxes,

      COUNT(o.order_id) AS totalOrders

    FROM kitchens k

    LEFT JOIN orders o
      ON k.kitchen_id = o.kitchen_id
      AND o.order_date = ?
      AND o.status = 'ACCEPTED'
      AND o.is_demo = ?

    GROUP BY
      k.kitchen_id,
      k.kitchen_name,
      k.location

    ORDER BY k.kitchen_id
  `, [getTodayIST(), isDemo]);

  return rows.map(row => ({
    kitchenId: row.kitchenId,
    kitchenName: row.kitchenName,
    location: row.location,
    totalVeg: Number(row.totalVeg),
    totalNonVeg: Number(row.totalNonVeg),
    totalBoxes: Number(row.totalBoxes),
    totalOrders: Number(row.totalOrders)
  }));
}