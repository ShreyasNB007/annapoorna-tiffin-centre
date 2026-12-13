import { describe, it, expect } from 'vitest';

import {
  isBeforeCutoff,
  getISTDateTime
} from '../src/utils/time';

describe('10 AM IST Order Cutoff', () => {

  it('accepts an order at 8:40 AM', () => {
    const time = new Date(
      '2026-12-13T08:40:00+05:30'
    );

    expect(isBeforeCutoff(time)).toBe(true);
  });

  it('accepts an order at 9:58 AM', () => {
    const time = new Date(
      '2026-12-13T09:58:00+05:30'
    );

    expect(isBeforeCutoff(time)).toBe(true);
  });

  it('accepts an order at 9:59:59 AM', () => {
    const time = new Date(
      '2026-12-13T09:59:59+05:30'
    );

    expect(isBeforeCutoff(time)).toBe(true);
  });

  it('rejects an order exactly at 10 AM', () => {
    const time = new Date(
      '2026-12-13T10:00:00+05:30'
    );

    expect(isBeforeCutoff(time)).toBe(false);
  });

  it('rejects an order at 10:00:01 AM', () => {
    const time = new Date(
      '2026-12-13T10:00:01+05:30'
    );

    expect(isBeforeCutoff(time)).toBe(false);
  });

  it('rejects an order at 10:04 AM', () => {
    const time = new Date(
      '2026-12-13T10:04:00+05:30'
    );

    expect(isBeforeCutoff(time)).toBe(false);
  });

  it('rejects an afternoon order', () => {
    const time = new Date(
      '2026-12-13T15:30:00+05:30'
    );

    expect(isBeforeCutoff(time)).toBe(false);
  });

  it('correctly handles UTC server timestamps', () => {
    const time = new Date(
      '2026-12-13T04:30:00Z'
    );

    expect(isBeforeCutoff(time)).toBe(false);
  });

  it('correctly converts UTC to IST', () => {
    const time = new Date(
      '2026-12-13T04:29:59Z'
    );

    const result = getISTDateTime(time);

    expect(result.time).toBe('09:59:59');
    expect(result.date).toBe('2026-12-13');
  });

  it('handles IST date rollover correctly', () => {
    const time = new Date(
      '2026-12-12T19:00:00Z'
    );

    const result = getISTDateTime(time);

    expect(result.date).toBe('2026-12-13');
    expect(result.time).toBe('00:30:00');
    expect(isBeforeCutoff(time)).toBe(true);
  });

});