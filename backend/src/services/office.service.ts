import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

export async function getOffices() {
  const [rows] = await pool.query<RowDataPacket[]>(`
    SELECT
      o.office_id AS officeId,
      o.office_name AS officeName,
      o.location,
      k.kitchen_id AS kitchenId,
      k.kitchen_name AS kitchenName,
      k.location AS kitchenLocation
    FROM offices o
    JOIN kitchens k
      ON o.kitchen_id = k.kitchen_id
    ORDER BY o.office_id
  `);

  return rows;
}

export async function getOfficeById(officeId: number) {
  const [rows] = await pool.execute<RowDataPacket[]>(`
    SELECT
      office_id AS officeId,
      office_name AS officeName,
      kitchen_id AS kitchenId
    FROM offices
    WHERE office_id = ?
  `, [officeId]);

  return rows[0] || null;
}