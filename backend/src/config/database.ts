import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import fs from 'node:fs';

dotenv.config();

const sslEnabled = process.env.DB_SSL === 'true';

const ssl = sslEnabled
  ? {
      ca: process.env.DB_CA_CERT
        ? process.env.DB_CA_CERT.replace(/\\n/g, '\n')
        : fs.readFileSync(
            process.env.DB_CA_PATH || './ca.pem',
            'utf8'
          ),
      rejectUnauthorized: true,
      verifyIdentity: true
    }
  : undefined;

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl,

  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,

  timezone: 'Z',
  dateStrings: true
});

export default pool;