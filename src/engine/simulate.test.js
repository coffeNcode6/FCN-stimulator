import { describe, it, expect } from 'vitest';
import { simulate, payoffCurve, cholesky, minRho } from './simulate.js';

const base = {
  notional: 100000, tenor: 12, coupon: 12, freq: 1, nAssets: 3,
  strike: 80, ko: 100, ki: 70, kiType: 'american',
  vol: 35, rho: 40, drift: 4, paths: 500, seed: 42,
};

describe('simulate', () => {
  it('outcome probabilities sum to 1', () => {
    const r = simulate(base);
    expect(r.pKO + r.pSafe + r.pLoss).toBeCloseTo(1, 10);
  });

  it('is deterministic for a given seed', () => {
    expect(simulate(base).meanRet).toBe(simulate(base).meanRet);
  });

  it('never returns more than notional plus all coupons', () => {
    const r = simulate(base);
    expect(r.p95).toBeLessThanOrEqual(0.12 + 1e-9);
  });

  it('coupon schedule matches the terms', () => {
    const r = simulate({ ...base, freq: 3 });
    expect(r.schedule).toHaveLength(4);
    expect(r.cpn).toBeCloseTo(3000, 6);
    expect(r.schedule[0].pPaid).toBe(1);
  });

  it('European knock-in never produces more losses than American', () => {
    const a = simulate(base);
    const e = simulate({ ...base, kiType: 'european' });
    expect(e.pLoss).toBeLessThanOrEqual(a.pLoss);
  });

  it('clamps impossible correlations', () => {
    const r = simulate({ ...base, nAssets: 4, rho: -50 });
    expect(r.rhoClamped).toBe(true);
    expect(r.rhoUsed).toBeGreaterThan(minRho(4));
  });

  it('a strongly falling single stock almost always ends in share delivery', () => {
    const r = simulate({ ...base, nAssets: 1, vol: 10, drift: -100, paths: 50 });
    expect(r.pLoss).toBeGreaterThan(0.9);
  });
});

describe('cholesky', () => {
  it('reproduces the correlation matrix', () => {
    const L = cholesky(3, 0.4);
    const c01 = L[1][0] * L[0][0];
    const c11 = L[1][0] ** 2 + L[1][1] ** 2;
    expect(c01).toBeCloseTo(0.4, 10);
    expect(c11).toBeCloseTo(1, 10);
  });
});

describe('payoffCurve', () => {
  it('caps upside at total coupons', () => {
    const { data, cap } = payoffCurve(base);
    expect(cap).toBe(12);
    expect(data.at(-1).noBreach).toBe(12);
  });

  it('loses from strike after knock-in', () => {
    const { data } = payoffCurve(base);
    const row = data.find((d) => d.x === -60); // final 40% vs strike 80% → −50% + 12%
    expect(row.breach).toBeCloseTo(-38, 6);
  });
});
