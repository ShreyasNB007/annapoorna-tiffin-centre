import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import fs from 'node:fs';
import path from 'node:path';

dotenv.config();

async function initializeDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: process.env.DB_SSL === 'true'
      ? {
          ca: fs.readFileSync(
            process.env.DB_CA_PATH || './ca.pem',
            'utf8'
          ),
          rejectUnauthorized: true,
          verifyIdentity: true
        }
      : undefined,

    multipleStatements: true,
    timezone: 'Z'
  });

  try {
    const schema = fs.readFileSync(
      path.resolve('../database/schema.sql'),
      'utf8'
    );

    await connection.query(schema);

    console.log('Database tables created successfully!');

    const seed = fs.readFileSync(
      path.resolve('../database/seed.sql'),
      'utf8'
    );

    await connection.query(seed);

    console.log('Sample data inserted successfully!');

    const [tables] = await connection.query('SHOW TABLES');

    console.table(tables);
  } finally {
    await connection.end();
  }
}

initializeDatabase().catch((error) => {
  console.error('Initialization failed:', error);
  process.exitCode = 1;
});