/** $12,345 / −$12,345 */
export const usd = (v) => (v < 0 ? '−$' : '$') + Math.abs(Math.round(v)).toLocaleString('en-US');

/** 0.123 → "12.3%" */
export const pct = (v, d = 1) => (v < 0 ? '−' : '') + Math.abs(v * 100).toFixed(d) + '%';

/** 0.123 → "+12.3%" */
export const signedPct = (v, d = 1) => (v > 0 ? '+' : '') + pct(v, d);

/** Probability → count out of 100 */
export const in100 = (v) => Math.round(v * 100);
