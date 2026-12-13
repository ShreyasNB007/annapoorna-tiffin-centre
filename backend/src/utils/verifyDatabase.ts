import pool from '../config/database';

async function verifyDatabase() {
  try {
    const [orders] = await pool.query(`
      SELECT
        o.order_id,
        f.office_name,
        k.kitchen_name,
        o.veg_quantity,
        o.non_veg_quantity,
        DATE_ADD(
          o.ordered_at,
          INTERVAL 330 MINUTE
        ) AS order_time_ist,
        o.status
      FROM orders o
      JOIN offices f
        ON o.office_id = f.office_id
      JOIN kitchens k
        ON o.kitchen_id = k.kitchen_id
      WHERE o.is_demo = TRUE
      AND o.order_date = DATE(
        UTC_TIMESTAMP() + INTERVAL 330 MINUTE
      )
      ORDER BY o.order_id
    `);

    console.log('\nSample Orders:');
    console.table(orders);

    const [totals] = await pool.query(`
      SELECT
        k.kitchen_name,

        COALESCE(SUM(o.veg_quantity), 0)
          AS total_veg,

        COALESCE(SUM(o.non_veg_quantity), 0)
          AS total_non_veg,

        COALESCE(
          SUM(o.veg_quantity + o.non_veg_quantity),
          0
        ) AS total_boxes

      FROM kitchens k

      LEFT JOIN orders o
        ON k.kitchen_id = o.kitchen_id
        AND o.status = 'ACCEPTED'
        AND o.is_demo = TRUE
        AND o.order_date = DATE(
          UTC_TIMESTAMP() + INTERVAL 330 MINUTE
        )

      GROUP BY k.kitchen_id, k.kitchen_name
      ORDER BY k.kitchen_id
    `);

    console.log('\nKitchen Totals:');
    console.table(totals);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

verifyDatabase();