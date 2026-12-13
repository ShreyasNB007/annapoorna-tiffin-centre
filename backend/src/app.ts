import express from 'express';
import pool from './config/database';

const app = express();

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Annapoorna Tiffin Centre API is running'
  });
});

app.get('/api/health/database', async (_req, res) => {
  try {
    await pool.query('SELECT 1');

    res.status(200).json({
      status: 'success',
      database: 'connected'
    });
  } catch {
    res.status(503).json({
      status: 'error',
      database: 'disconnected'
    });
  }
});

export default app;