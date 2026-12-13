import { describe, it, expect } from 'vitest';

import {
  orderSchema,
  demoOrderSchema
} from '../src/validators/order.validator';

describe('Order Input Validation', () => {

  const validOrder = {
    officeId: 1,
    vegQuantity: 40,
    nonVegQuantity: 20
  };

  it('accepts valid order details', () => {
    expect(
      orderSchema.safeParse(validOrder).success
    ).toBe(true);
  });

  it('accepts veg-only orders', () => {
    expect(orderSchema.safeParse({
      officeId: 1,
      vegQuantity: 15,
      nonVegQuantity: 0
    }).success).toBe(true);
  });

  it('accepts non-veg-only orders', () => {
    expect(orderSchema.safeParse({
      officeId: 1,
      vegQuantity: 0,
      nonVegQuantity: 10
    }).success).toBe(true);
  });

  it('rejects negative quantities', () => {
    expect(orderSchema.safeParse({
      ...validOrder,
      vegQuantity: -5
    }).success).toBe(false);
  });

  it('rejects decimal quantities', () => {
    expect(orderSchema.safeParse({
      ...validOrder,
      vegQuantity: 2.5
    }).success).toBe(false);
  });

  it('rejects zero total boxes', () => {
    expect(orderSchema.safeParse({
      officeId: 1,
      vegQuantity: 0,
      nonVegQuantity: 0
    }).success).toBe(false);
  });

  it('accepts exactly 250 boxes', () => {
    expect(orderSchema.safeParse({
      officeId: 1,
      vegQuantity: 200,
      nonVegQuantity: 50
    }).success).toBe(true);
  });

  it('rejects more than 250 boxes', () => {
    expect(orderSchema.safeParse({
      officeId: 1,
      vegQuantity: 200,
      nonVegQuantity: 51
    }).success).toBe(false);
  });

  it('rejects invalid office ID', () => {
    expect(orderSchema.safeParse({
      ...validOrder,
      officeId: 0
    }).success).toBe(false);
  });

  it('rejects missing office ID', () => {
    expect(orderSchema.safeParse({
      vegQuantity: 10,
      nonVegQuantity: 5
    }).success).toBe(false);
  });

  it('rejects string quantities', () => {
    expect(orderSchema.safeParse({
      ...validOrder,
      vegQuantity: '40'
    }).success).toBe(false);
  });

  it('rejects simulated time in live orders', () => {
    expect(orderSchema.safeParse({
      ...validOrder,
      simulatedTime: '09:00'
    }).success).toBe(false);
  });

  it('accepts valid demo time', () => {
    expect(demoOrderSchema.safeParse({
      ...validOrder,
      simulatedTime: '09:59'
    }).success).toBe(true);
  });

  it('rejects invalid demo time', () => {
    expect(demoOrderSchema.safeParse({
      ...validOrder,
      simulatedTime: '25:90'
    }).success).toBe(false);
  });

});