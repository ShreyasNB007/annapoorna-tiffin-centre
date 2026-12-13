import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from 'vitest';

import request from 'supertest';

vi.mock('../src/config/database', () => ({
  default: {
    execute: vi.fn(),
    query: vi.fn(),
    getConnection: vi.fn()
  }
}));

import app from '../src/app';
import pool from '../src/config/database';

const executeMock = vi.mocked(pool.execute);
const queryMock = vi.mocked(pool.query);

const validOrder = {
  officeId: 1,
  vegQuantity: 10,
  nonVegQuantity: 5
};

function mockOffice() {
  executeMock.mockResolvedValueOnce([
    [
      {
        officeId: 1,
        officeName: 'Hebbal Software Office',
        kitchenId: 1
      }
    ],
    []
  ]);
}

function mockInsert() {
  executeMock.mockResolvedValueOnce([
    {
      insertId: 100,
      affectedRows: 1
    } as any,
    []
  ]);
}

describe('Annapoorna REST API Tests', () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns API health status', async () => {

    const response = await request(app)
      .get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('success');
  });

  it('returns database health status', async () => {

    queryMock.mockResolvedValueOnce([
      [{ result: 1 }],
      []
    ]);

    const response = await request(app)
      .get('/api/health/database');

    expect(response.status).toBe(200);
    expect(response.body.database).toBe('connected');
  });

  it('returns registered offices', async () => {

    queryMock.mockResolvedValueOnce([
      [
        {
          officeId: 1,
          officeName: 'Hebbal Software Office',
          kitchenId: 1
        }
      ],
      []
    ]);

    const response = await request(app)
      .get('/api/offices');

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });

  it('accepts a demo order at 9:59 AM', async () => {

    mockOffice();
    mockInsert();

    const response = await request(app)
      .post('/api/demo/orders')
      .send({
        ...validOrder,
        simulatedTime: '09:59'
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('ACCEPTED');
    expect(response.body.data.totalBoxes).toBe(15);
    expect(response.body.data.isDemo).toBe(true);
  });

  it('rejects a demo order exactly at 10 AM', async () => {

    mockOffice();
    mockInsert();

    const response = await request(app)
      .post('/api/demo/orders')
      .send({
        ...validOrder,
        simulatedTime: '10:00'
      });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);

    expect(response.body.data.status)
      .toBe('REJECTED_LATE');
  });

  it('rejects a late order at 10:04 AM', async () => {

    mockOffice();
    mockInsert();

    const response = await request(app)
      .post('/api/demo/orders')
      .send({
        ...validOrder,
        simulatedTime: '10:04'
      });

    expect(response.status).toBe(409);
    expect(response.body.data.status)
      .toBe('REJECTED_LATE');
  });

  it('rejects invalid quantities', async () => {

    const response = await request(app)
      .post('/api/demo/orders')
      .send({
        ...validOrder,
        vegQuantity: -5,
        simulatedTime: '09:00'
      });

    expect(response.status).toBe(400);
    expect(executeMock).not.toHaveBeenCalled();
  });

  it('rejects an unknown office', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    const response = await request(app)
      .post('/api/demo/orders')
      .send({
        ...validOrder,
        officeId: 999,
        simulatedTime: '09:00'
      });

    expect(response.status).toBe(404);
  });

  it('accepts live orders before cutoff', async () => {

    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(
      new Date('2026-12-13T09:59:59+05:30')
    );

    mockOffice();
    mockInsert();

    const response = await request(app)
      .post('/api/orders')
      .send(validOrder);

    expect(response.status).toBe(201);
    expect(response.body.data.isDemo).toBe(false);
  });

  it('rejects live orders at the cutoff', async () => {

    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(
      new Date('2026-12-13T10:00:00+05:30')
    );

    mockOffice();
    mockInsert();

    const response = await request(app)
      .post('/api/orders')
      .send(validOrder);

    expect(response.status).toBe(409);
    expect(response.body.data.status)
      .toBe('REJECTED_LATE');
  });

  it('prevents client timestamp manipulation', async () => {

    const response = await request(app)
      .post('/api/orders')
      .send({
        ...validOrder,
        simulatedTime: '09:00'
      });

    expect(response.status).toBe(400);
    expect(executeMock).not.toHaveBeenCalled();
  });

  it('stores demo orders with is_demo enabled', async () => {

    mockOffice();
    mockInsert();

    await request(app)
      .post('/api/demo/orders')
      .send({
        ...validOrder,
        simulatedTime: '09:00'
      });

    const insertParameters =
      executeMock.mock.calls[1][1] as unknown[];

    expect(insertParameters[7]).toBe(true);
  });

  it('stores live orders with is_demo disabled', async () => {

    mockOffice();
    mockInsert();

    await request(app)
      .post('/api/orders')
      .send(validOrder);

    const insertParameters =
      executeMock.mock.calls[1][1] as unknown[];

    expect(insertParameters[7]).toBe(false);
  });

  it('retrieves demo kitchen totals separately', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    const response = await request(app)
      .get('/api/kitchens/totals?demo=true');

    expect(response.status).toBe(200);
    expect(response.body.mode).toBe('demo');

    expect(executeMock).toHaveBeenCalledWith(
      expect.stringContaining('o.is_demo = ?'),
      [expect.any(String), true]
    );
  });

  it('retrieves live kitchen totals separately', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    const response = await request(app)
      .get('/api/kitchens/totals');

    expect(response.status).toBe(200);
    expect(response.body.mode).toBe('live');

    expect(executeMock).toHaveBeenCalledWith(
      expect.stringContaining('o.is_demo = ?'),
      [expect.any(String), false]
    );
  });

  it('retrieves demo order history', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    const response = await request(app)
      .get('/api/orders/today?demo=true');

    expect(response.status).toBe(200);
    expect(response.body.mode).toBe('demo');

    expect(executeMock).toHaveBeenCalledWith(
      expect.stringContaining('o.is_demo = ?'),
      [expect.any(String), true]
    );
  });

  it('returns system cutoff information', async () => {

    vi.useFakeTimers({ toFake: ['Date'] });

    vi.setSystemTime(
      new Date('2026-12-13T09:30:00+05:30')
    );

    const response = await request(app)
      .get('/api/system/status');

    expect(response.status).toBe(200);
    expect(response.body.data.cutoff).toBe('10:00');
    expect(response.body.data.timezone).toBe('Asia/Kolkata');
    expect(response.body.data.orderingOpen).toBe(true);
  });

  it('returns 404 for unknown endpoints', async () => {

    const response = await request(app)
      .get('/api/unknown');

    expect(response.status).toBe(404);
  });

  it('returns 503 when the database is unavailable', async () => {

    queryMock.mockRejectedValueOnce(
      new Error('Database unavailable')
    );

    const response = await request(app)
      .get('/api/health/database');

    expect(response.status).toBe(503);
  });

  it('resets only demo orders', async () => {

    const connection = {
      beginTransaction: vi.fn().mockResolvedValue(undefined),
      execute: vi.fn().mockResolvedValue([{}, []]),
      commit: vi.fn().mockResolvedValue(undefined),
      rollback: vi.fn().mockResolvedValue(undefined),
      release: vi.fn()
    };

    vi.mocked(pool.getConnection)
      .mockResolvedValueOnce(connection as any);

    const response = await request(app)
      .post('/api/demo/reset');

    expect(response.status).toBe(200);

    expect(connection.execute).toHaveBeenCalledWith(
      expect.stringContaining('WHERE is_demo = TRUE'),
      [expect.any(String)]
    );

    expect(connection.execute).toHaveBeenCalledTimes(5);
    expect(connection.commit).toHaveBeenCalled();
    expect(connection.release).toHaveBeenCalled();
  });

});