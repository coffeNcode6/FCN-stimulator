/**
 * Fixed Coupon Note (FCN) Monte Carlo engine.
 *
 * Model: each stock follows geometric Brownian motion with daily steps
 * (21 trading days per month). Correlated shocks come from the Cholesky
 * factor of an equicorrelation matrix. The note is driven by the worst
 * performer in the basket.
 *
 * All barrier / strike inputs are expressed in % of initial spot.
 */

const STEPS_PER_MONTH = 21;
const DT = 1 / 252;
const SAMPLE_PATHS = 30;

/** Mulberry32 – small, fast, seedable PRNG (uniform in [0, 1)). */
export function rng32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box–Muller standard normal generator (uses both outputs). */
export function makeGauss(uniform) {
  let spare = null;
  return function gauss() {
    if (spare !== null) {
      const s = spare;
      spare = null;
      return s;
    }
    let u = 0;
    while (u === 0) u = uniform();
    const v = uniform();
    const m = Math.sqrt(-2 * Math.log(u));
    spare = m * Math.sin(2 * Math.PI * v);
    return m * Math.cos(2 * Math.PI * v);
  };
}

/** Lowest pairwise correlation that keeps an n×n equicorrelation matrix valid. */
export function minRho(n) {
  return n <= 1 ? -1 : -1 / (n - 1);
}

/** Cholesky factor (lower-triangular) of an n×n equicorrelation matrix. */
export function cholesky(n, rho) {
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = i === j ? 1 : rho;
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-10)) : s / L[j][j];
    }
  }
  return L;
}

function quantile(sorted, q) {
  const i = (sorted.length - 1) * q;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

/** Outcome codes */
export const OUTCOME = { KNOCK_OUT: 0, MATURED: 1, LOSS: 2 };

/**
 * Run the simulation.
 * @param {object} p
 * @param {number} p.notional   Investment amount ($)
 * @param {number} p.tenor      Months (multiple of freq)
 * @param {number} p.coupon     % p.a.
 * @param {1|3}    p.freq       Months between coupon / observation dates
 * @param {number} p.nAssets    Basket size (1–4)
 * @param {number} p.strike     % of initial
 * @param {number} p.ko         Knock-out barrier, % of initial
 * @param {number} p.ki         Knock-in barrier, % of initial
 * @param {'american'|'european'} p.kiType
 * @param {number} p.vol        % annualised
 * @param {number} p.rho        % pairwise correlation
 * @param {number} p.drift      % p.a.
 * @param {number} p.paths      Number of simulated paths
 * @param {number} p.seed       PRNG seed
 */
export function simulate(p) {
  const N = p.notional;
  const { tenor, freq } = p;
  const n = p.nAssets;
  const K = p.strike / 100;
  const KO = p.ko / 100;
  const KI = p.ki / 100;
  const sig = p.vol / 100;
  const mu = p.drift / 100;
  const c = p.coupon / 100;

  const rhoFloor = minRho(n) + 0.005;
  const rho = n === 1 ? 0 : Math.max(p.rho / 100, rhoFloor);

  const steps = tenor * STEPS_PER_MONTH;
  const obsEvery = freq * STEPS_PER_MONTH;
  const nObs = Math.round(tenor / freq);
  const driftStep = (mu - 0.5 * sig * sig) * DT;
  const volStep = sig * Math.sqrt(DT);
  const L = cholesky(n, rho);
  const gauss = makeGauss(rng32(p.seed));
  const cpn = (N * c * freq) / 12;
  const american = p.kiType === 'american';
  const paths = p.paths;

  const nSamples = Math.min(SAMPLE_PATHS, paths);
  const rec = Math.max(1, Math.round(steps / 120)); // ~120 points per sample path
  const samples = [];
  const koAt = new Array(nObs + 1).fill(0);
  const rets = new Float64Array(paths);

  let sumPay = 0, sumHold = 0, nKO = 0, nSafe = 0, nLoss = 0, nKI = 0, nNeg = 0;
  let koHold = 0, lossRet = 0;

  const z = new Float64Array(n);
  const x = new Float64Array(n); // log-performance of each stock

  for (let path = 0; path < paths; path++) {
    x.fill(0);
    let kiHit = false;
    let coupons = 0;
    let hold = tenor;
    let out = OUTCOME.MATURED;
    let redemption = N;
    let w = 1;
    const record = path < nSamples ? [[0, 1]] : null;

    for (let k = 1; k <= steps; k++) {
      for (let i = 0; i < n; i++) z[i] = gauss();
      let minLog = Infinity;
      for (let i = 0; i < n; i++) {
        const Li = L[i];
        let e = 0;
        for (let j = 0; j <= i; j++) e += Li[j] * z[j];
        x[i] += driftStep + volStep * e;
        if (x[i] < minLog) minLog = x[i];
      }
      w = Math.exp(minLog);

      if (american && w < KI) kiHit = true;
      if (record && (k % rec === 0 || k % obsEvery === 0)) record.push([k, w]);

      if (k % obsEvery === 0) {
        const o = k / obsEvery;
        coupons += cpn;
        if (o < nObs && w >= KO) {
          out = OUTCOME.KNOCK_OUT;
          hold = o * freq;
          koAt[o]++;
          break;
        }
      }
    }

    if (out !== OUTCOME.KNOCK_OUT) {
      if (!american && w < KI) kiHit = true;
      if (kiHit && w < K) {
        out = OUTCOME.LOSS;
        redemption = (N * w) / K;
      }
    }

    if (kiHit) nKI++;
    const pay = redemption + coupons;
    const ret = pay / N - 1;
    rets[path] = ret;
    sumPay += pay;
    sumHold += hold;
    if (ret < 0) nNeg++;
    if (out === OUTCOME.KNOCK_OUT) { nKO++; koHold += hold; }
    else if (out === OUTCOME.MATURED) nSafe++;
    else { nLoss++; lossRet += ret; }
    if (record) samples.push({ pts: record, out, hold, ret });
  }

  // Sample paths on a shared step grid for charting
  const grid = [];
  for (let k = 0; k <= steps; k++) if (k === 0 || k % rec === 0 || k % obsEvery === 0) grid.push(k);
  const idx = new Map(grid.map((k, i) => [k, i]));
  const rows = grid.map((k) => ({ t: +(k / STEPS_PER_MONTH).toFixed(3) }));
  let yMin = Infinity, yMax = -Infinity;
  samples.forEach((s, i) => {
    for (const [k, v] of s.pts) {
      rows[idx.get(k)]['p' + i] = +(v * 100).toFixed(2);
      if (v < yMin) yMin = v;
      if (v > yMax) yMax = v;
    }
  });

  // Coupon schedule with survival probabilities
  const schedule = [];
  let alive = paths;
  for (let o = 1; o <= nObs; o++) {
    const pPaid = alive / paths;
    schedule.push({ o, month: o * freq, coupon: cpn, cum: cpn * o, pPaid, pKO: koAt[o] / paths, exp: cpn * pPaid, final: o === nObs });
    alive -= koAt[o];
  }

  // Return histogram
  const sorted = Array.from(rets).sort((a, b) => a - b);
  const lo = Math.floor(Math.min(sorted[0], 0) * 20) / 20;
  const hi = Math.ceil(Math.max(sorted[sorted.length - 1], 0.0001) * 20) / 20;
  let bw = 0.05;
  if ((hi - lo) / bw > 28) bw = 0.1;
  if ((hi - lo) / bw > 28) bw = 0.2;
  const hist = [];
  for (let b = lo; b < hi - 1e-9; b += bw) hist.push({ lo: b, hi: b + bw, n: 0 });
  for (const r of sorted) {
    const i = Math.min(hist.length - 1, Math.max(0, Math.floor((r - lo) / bw + 1e-9)));
    hist[i].n++;
  }
  hist.forEach((h) => { h.pct = (h.n / paths) * 100; h.label = (h.lo * 100).toFixed(0) + '%'; });

  const meanRet = sumPay / paths / N - 1;
  const meanHold = sumHold / paths;

  return {
    paths,
    meanRet,
    meanPay: sumPay / paths,
    meanHold,
    annRet: meanRet / (meanHold / 12),
    pKO: nKO / paths,
    pSafe: nSafe / paths,
    pLoss: nLoss / paths,
    pKI: nKI / paths,
    pNeg: nNeg / paths,
    koAvgHold: nKO ? koHold / nKO : 0,
    lossAvgRet: nLoss ? lossRet / nLoss : 0,
    p5: quantile(sorted, 0.05),
    p50: quantile(sorted, 0.5),
    p95: quantile(sorted, 0.95),
    worst: sorted[0],
    rows,
    samples: samples.map((s) => ({ out: s.out, hold: s.hold, ret: s.ret })),
    yMin,
    yMax,
    schedule,
    hist,
    rhoUsed: rho,
    rhoClamped: n > 1 && p.rho / 100 < rhoFloor,
    cpn,
    nObs,
  };
}

/**
 * Deterministic payoff-at-maturity curve (assumes no autocall).
 * x = final worst-of performance in % (−60 … +40).
 */
export function payoffCurve(p) {
  const K = p.strike / 100;
  const KI = p.ki / 100;
  const cap = (p.coupon * p.tenor) / 12;
  const american = p.kiType === 'american';
  const data = [];
  for (let x = -60; x <= 40.0001; x += 0.25) {
    const xs = +x.toFixed(2);
    const w = 1 + xs / 100;
    const loss = (Math.min(w / K, 1) - 1) * 100;
    const row = { x: xs, stock: xs };
    if (american) {
      row.noBreach = w >= KI ? cap : null;
      row.breach = cap + loss;
    } else {
      row.euro = w >= KI ? cap : cap + loss;
    }
    data.push(row);
  }
  return { data, cap };
}
