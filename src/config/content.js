/** Default note terms and model assumptions */
export const DEFAULTS = {
  notional: 100000,
  tenor: 12,
  coupon: 12,
  freq: 1,
  nAssets: 3,
  strike: 80,
  ko: 100,
  ki: 70,
  kiType: 'american',
  vol: 35,
  rho: 40,
  drift: 4,
  paths: 1000,
};

export const DEFAULT_SEED = 20261214;

/** Scenario presets (illustrative parameter sets) */
export const PRESETS = {
  base: { label: 'Market baseline (defaults)', p: { ...DEFAULTS } },
  bull: { label: 'Bull market rally', p: { notional: 100000, tenor: 12, coupon: 9, freq: 1, nAssets: 3, strike: 85, ko: 100, ki: 70, kiType: 'american', vol: 24, rho: 55, drift: 18 } },
  side: { label: 'Sideways / low volatility', p: { notional: 100000, tenor: 12, coupon: 6.5, freq: 3, nAssets: 2, strike: 90, ko: 103, ki: 75, kiType: 'european', vol: 15, rho: 60, drift: 1 } },
  crash: { label: 'Single-stock crash', p: { notional: 100000, tenor: 12, coupon: 14, freq: 1, nAssets: 3, strike: 80, ko: 100, ki: 65, kiType: 'american', vol: 50, rho: 10, drift: -25 } },
  tech: { label: 'High-vol tech basket', p: { notional: 250000, tenor: 6, coupon: 24, freq: 1, nAssets: 4, strike: 75, ko: 100, ki: 60, kiType: 'american', vol: 60, rho: 55, drift: 8 } },
};

/** Technical definitions, shown in the "?" tooltips */
export const TIPS = {
  notional: 'Notional principal: the amount invested. Coupons and principal are paid as a percentage of this amount.',
  tenor: 'Tenor: total life of the note if it is never autocalled. Longer tenors pay more coupons but leave more time for a barrier breach.',
  coupon: 'Annualised coupon rate. Paid unconditionally on each observation date while the note is alive, so 12% p.a. paid monthly = 1% per month.',
  freq: 'Coupon and observation frequency: how often coupons are paid and the autocall barrier is tested.',
  nAssets: 'Worst-of basket: the payoff is driven by the worst-performing stock. More stocks raise the chance one falls hard, which is why issuers pay higher coupons.',
  strike: 'Strike: if knock-in has occurred and the worst stock ends below this level, you receive shares (or cash equivalent) at this price — redemption = notional × final ÷ strike.',
  ko: 'Knock-out (autocall) barrier: on any observation date before maturity, if the worst stock is at or above this level the note terminates with the period coupon plus 100% principal.',
  ki: 'Knock-in barrier: once breached, principal protection is lost. American = monitored on every trading day; European = monitored only at maturity.',
  vol: 'Implied volatility (annualised). Higher volatility raises both autocall and barrier-breach probabilities; the net effect on worst-of notes is usually negative.',
  rho: 'Pairwise correlation. Low correlation makes it likelier that at least one stock collapses on its own, which hurts a worst-of investor.',
  drift: 'Assumed annual drift of each stock. Around the risk-free rate (~4%) gives a pricing-style view; presets change it to express a market view.',
  paths: 'Number of Monte Carlo scenarios. More paths are smoother but slower.',
  expRet: 'Mean total payoff (principal or shares plus all coupons) across all simulated paths, versus the amount invested.',
  pKO: 'Share of paths where the note autocalled before maturity.',
  pLoss: 'Share of paths ending in share delivery: knock-in occurred and the worst stock finished below strike.',
  hold: 'Average life of the note, counting early knock-outs.',
  payoff: 'Total return at maturity, assuming no autocall, against the final performance of the worst stock.',
  paths2: 'Sample paths of the worst-of level. Green = knocked out early, blue = matured with full principal, red = share delivery.',
};

/** Plain-English hints shown under each control in customer view */
export const HINTS = {
  notional: 'The amount you put in.',
  tenor: 'The longest your money could be tied up. The note may end sooner.',
  coupon: 'Your fixed income, paid while the note is running — even if the stocks fall.',
  freq: 'How often you are paid, and how often the early-exit check happens.',
  nAssets: 'Your result depends on whichever stock does worst. More stocks = higher income, but more risk.',
  ko: 'If every stock is at or above this level on a check date, the note ends early and you get all your money back.',
  strike: 'If you do take a loss, it is measured from this price.',
  ki: 'Your safety net. If the weakest stock falls below this, your money is no longer protected.',
  kiType: 'Daily: the safety net can break on any trading day. Final day: only the last day counts — safer for you.',
  vol: 'How much the stocks jump around. Bigger swings mean more chance of breaking the safety net.',
  rho: 'How much the stocks move together. Low means a bigger chance that one of them falls on its own.',
};

export const GLOSSARY = [
  ['Fixed Coupon Note (FCN)', 'An investment that pays you a fixed income for a set period. In return, you accept that if a stock falls a lot, you may get shares back instead of your cash.'],
  ['Coupon', 'The fixed income payment you receive, e.g. 12% a year paid as 1% every month. You get it as long as the note is running.'],
  ['Worst-of', 'The note watches several stocks but only the weakest one matters. If any single stock falls hard, it affects you.'],
  ['Early exit (knock-out / autocall)', 'If every stock is at or above the early-exit level on a check date, the note ends and you get all your money back plus that coupon.'],
  ['Safety net (knock-in barrier)', 'A floor, e.g. 70% of the starting price. As long as the weakest stock never closes below it, your money is protected.'],
  ['Conversion price (strike)', 'If the safety net breaks and the weakest stock ends below this price, you receive that stock at this price instead of cash, so its value is below what you invested.'],
  ['Volatility', 'How much a stock price swings. Higher swings mean higher coupons are offered, but more risk of a loss.'],
  ['Correlation', 'How much the stocks move together. When they move independently, the chance that one of them drops sharply goes up.'],
  ['Simulation (Monte Carlo)', 'The dashboard plays out 1,000 possible futures for the stocks and counts how often each outcome happens. It is an estimate, not a prediction.'],
];

/** Chart colours */
export const C = {
  ko: '#34d399',
  safe: '#60a5fa',
  loss: '#f87171',
  acc: '#38bdf8',
  strike: '#e2e8f0',
  grid: '#1c283c',
  axis: '#7d8ea8',
  mute: '#8fa0b8',
};
export const OUT_COL = [C.ko, C.safe, C.loss];

export const tooltipStyle = {
  background: '#16233a',
  border: '1px solid #2d3f5c',
  borderRadius: 8,
  color: '#e6edf6',
  fontSize: 13,
};
