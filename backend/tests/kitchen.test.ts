import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from 'vitest';

vi.mock('../src/config/database', () => ({
  default: {
    execute: vi.fn()
  }
}));

import pool from '../src/config/database';

import {
  getKitchenTotals
} from '../src/services/kitchen.service';

import { getTodayIST } from '../src/utils/time';

const executeMock = vi.mocked(pool.execute);

describe('Kitchen Aggregation Service', () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('returns expected kitchen totals', async () => {

    executeMock.mockResolvedValueOnce([
      [
        {
          kitchenId: 1,
          kitchenName: 'Kitchen 1',
          location: 'Hebbal',
          totalVeg: '40',
          totalNonVeg: '20',
          totalBoxes: '60',
          totalOrders: 1
        },
        {
          kitchenId: 2,
          kitchenName: 'Kitchen 2',
          location: 'Saraswathipuram',
          totalVeg: '45',
          totalNonVeg: '0',
          totalBoxes: '45',
          totalOrders: 2
        }
      ],
      []
    ]);

    const kitchens = await getKitchenTotals(true);

    expect(kitchens).toHaveLength(2);

    expect(kitchens[0].totalBoxes).toBe(60);
    expect(kitchens[1].totalBoxes).toBe(45);

    const total = kitchens.reduce(
      (sum, kitchen) => sum + kitchen.totalBoxes,
      0
    );

    expect(total).toBe(105);
  });

  it('converts MySQL numeric strings to numbers', async () => {

    executeMock.mockResolvedValueOnce([
      [
        {
          kitchenId: 1,
          kitchenName: 'Kitchen 1',
          location: 'Hebbal',
          totalVeg: '40',
          totalNonVeg: '20',
          totalBoxes: '60',
          totalOrders: '1'
        }
      ],
      []
    ]);

    const result = await getKitchenTotals(true);

    expect(typeof result[0].totalVeg).toBe('number');
    expect(typeof result[0].totalBoxes).toBe('number');
    expect(result[0].totalOrders).toBe(1);
  });

  it('returns zero totals for an empty kitchen', async () => {

    executeMock.mockResolvedValueOnce([
      [
        {
          kitchenId: 1,
          kitchenName: 'Kitchen 1',
          location: 'Hebbal',
          totalVeg: '0',
          totalNonVeg: '0',
          totalBoxes: '0',
          totalOrders: 0
        }
      ],
      []
    ]);

    const result = await getKitchenTotals(false);

    expect(result[0].totalBoxes).toBe(0);
    expect(result[0].totalOrders).toBe(0);
  });

  it('includes only accepted orders in the SQL query', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    await getKitchenTotals(true);

    const sql = executeMock.mock.calls[0][0];

    expect(sql).toContain(
      "o.status = 'ACCEPTED'"
    );
  });

  it('filters orders by the current IST date', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    await getKitchenTotals(true);

    expect(executeMock).toHaveBeenCalledWith(
      expect.stringContaining('o.order_date = ?'),
      [getTodayIST(), true]
    );
  });

  it('uses SQL aggregation for veg and non-veg', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    await getKitchenTotals(true);

    const sql = executeMock.mock.calls[0][0];

    expect(sql).toContain('SUM(o.veg_quantity)');
    expect(sql).toContain('SUM(o.non_veg_quantity)');
  });

  it('uses LEFT JOIN to retain empty kitchens', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    await getKitchenTotals(false);

    expect(executeMock).toHaveBeenCalledWith(
      expect.stringContaining('LEFT JOIN orders'),
      expect.any(Array)
    );
  });

  it('requests only demo data in demo mode', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    await getKitchenTotals(true);

    expect(executeMock).toHaveBeenCalledWith(
      expect.stringContaining('o.is_demo = ?'),
      [getTodayIST(), true]
    );
  });

  it('requests only live data in live mode', async () => {

    executeMock.mockResolvedValueOnce([[], []]);

    await getKitchenTotals(false);

    expect(executeMock).toHaveBeenCalledWith(
      expect.stringContaining('o.is_demo = ?'),
      [getTodayIST(), false]
    );
  });

});