import pool from '../config/database';

async function testDatabase() {
  try {
    const [rows] = await pool.query(
      'SELECT DATABASE() AS database_name, NOW() AS server_time'
    );

    console.log('MySQL connection successful!');
    console.table(rows);
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testDatabase();