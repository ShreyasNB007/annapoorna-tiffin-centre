import path from 'node:path';
import fs from 'node:fs';

import express, {
  Request,
  Response,
  NextFunction
} from 'express';

import pool from './config/database';

import officeRoutes from './routes/office.routes';
import orderRoutes from './routes/order.routes';
import kitchenRoutes from './routes/kitchen.routes';
import dashboardRoutes from './routes/dashboard.routes';
import demoRoutes from './routes/demo.routes';
import systemRoutes from './routes/system.routes';

const app = express();

app.disable('x-powered-by');

app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Annapoorna Tiffin Centre API is running'
  });
});

app.get('/api/health/database', async (_req, res) => {
  try {
    await pool.query('SELECT 1');

    res.json({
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

app.use('/api/offices', officeRoutes);

app.use('/api/orders', orderRoutes);

app.use('/api/kitchens', kitchenRoutes);

app.use('/api/dashboard', dashboardRoutes);

app.use('/api/demo', demoRoutes);

app.use('/api/system', systemRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});
// Serve React production frontend
const frontendPath = path.resolve(
  __dirname,
  '../../frontend/dist'
);

if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath));

  // React Router fallback
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(
      path.join(frontendPath, 'index.html')
    );
  });
}
app.use((
  error: Error & { status?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(error);

  if (error.status === 400) {
    res.status(400).json({
      success: false,
      message: 'Invalid request body'
    });

    return;
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

export default app;