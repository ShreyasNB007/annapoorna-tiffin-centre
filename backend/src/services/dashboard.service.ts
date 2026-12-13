import pool from '../config/database';
import { RowDataPacket } from 'mysql2';
import { getTodayIST } from '../utils/time';

export async function getDashboardStats(
  isDemo: boolean = false
) {
  const [rows] = await pool.execute<RowDataPacket[]>(`
    SELECT
      COUNT(*) AS totalOrders,

      COALESCE(SUM(
        CASE WHEN status = 'ACCEPTED'
        THEN 1 ELSE 0 END
      ), 0) AS acceptedOrders,

      COALESCE(SUM(
        CASE WHEN status = 'REJECTED_LATE'
        THEN 1 ELSE 0 END
      ), 0) AS rejectedOrders,

      COALESCE(SUM(
        CASE WHEN status = 'ACCEPTED'
        THEN veg_quantity ELSE 0 END
      ), 0) AS totalVeg,

      COALESCE(SUM(
        CASE WHEN status = 'ACCEPTED'
        THEN non_veg_quantity ELSE 0 END
      ), 0) AS totalNonVeg,

      COALESCE(SUM(
        CASE WHEN status = 'ACCEPTED'
        THEN veg_quantity + non_veg_quantity
        ELSE 0 END
      ), 0) AS acceptedBoxes,

      COALESCE(SUM(
        CASE WHEN status = 'REJECTED_LATE'
        THEN veg_quantity + non_veg_quantity
        ELSE 0 END
      ), 0) AS rejectedBoxes

    FROM orders
    WHERE order_date = ?
      AND is_demo = ?
  `, [getTodayIST(), isDemo]);

  const row = rows[0];

  return {
    totalOrders: Number(row.totalOrders),
    acceptedOrders: Number(row.acceptedOrders),
    rejectedOrders: Number(row.rejectedOrders),
    totalVeg: Number(row.totalVeg),
    totalNonVeg: Number(row.totalNonVeg),
    acceptedBoxes: Number(row.acceptedBoxes),
    rejectedBoxes: Number(row.rejectedBoxes)
  };
}