import { GLOSSARY } from '../config/content.js';
import { usd } from '../lib/format.js';

export function RiskNotice({ p, res }) {
  const stockWord = p.nAssets > 1 ? 'the weakest stock' : 'the stock';
  return (
    <section className="rounded-xl border border-rose-400/25 bg-rose-400/[0.06] p-4 sm:p-5">
      <h2 className="text-[17px] font-semibold mb-2 text-rose-100">Important things to know before investing</h2>
      <ul className="grid gap-x-6 gap-y-2 md:grid-cols-2 text-[14px] leading-relaxed text-slate-300 list-disc pl-5">
        <li>
          <b>You can lose a large part of your money.</b> If {stockWord} falls through the safety net and stays low, you receive shares worth less
          than you invested. The coupons only partly make up for it.
        </li>
        <li>
          <b>Your upside is capped.</b> The most you can earn is the coupons ({usd(res.cpn * res.nObs)} here), even if the stocks double.
        </li>
        <li>
          <b>It may end early.</b> If stocks rise, you get your money back sooner and may have to reinvest at lower rates.
        </li>
        {p.nAssets > 1 && (
          <li>
            <b>One bad stock is enough.</b> With {p.nAssets} stocks, the note follows whichever is weakest — the others doing well does not help.
          </li>
        )}
        <li>
          <b>You depend on the issuer.</b> Payments rely on the bank that issues the note being able to pay. This simulation does not include that
          risk, fees or taxes.
        </li>
        <li>
          <b>This is a simulation, not a forecast.</b> Real markets can behave differently from these assumptions. Talk to your adviser and read the
          product documents before investing.
        </li>
      </ul>
    </section>
  );
}

export function Glossary() {
  return (
    <section className="rounded-xl bg-panel border border-[#1c2940] p-4 sm:p-5">
      <h2 className="text-[17px] font-semibold mb-3">Glossary</h2>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {GLOSSARY.map(([term, def]) => (
          <div key={term} className="rounded-lg bg-panel2 border border-[#1c2940] p-3">
            <dt className="font-semibold text-[14px] text-sky-200 mb-1">{term}</dt>
            <dd className="text-[13.5px] leading-relaxed text-slate-300">{def}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Methodology() {
  return (
    <details className="rounded-xl bg-panel2 border border-[#1c2940] p-4 text-[14px] text-slate-400">
      <summary className="cursor-pointer font-semibold text-slate-300 min-h-[28px]">Methodology</summary>
      <div className="mt-2 space-y-2 max-w-[75ch]">
        <p>
          Each stock follows geometric Brownian motion with daily steps (21 per month), drift μ and volatility σ. Correlated shocks come from a
          Cholesky factor of the equicorrelation matrix; the worst-of level is the minimum of the stocks' performances since inception.
        </p>
        <p>
          On each observation date the fixed coupon (notional × rate × period) is paid. Before maturity, if the worst-of level is at or above the
          knock-out barrier the note ends with 100% principal. At maturity, if knock-in occurred (any daily close below the barrier for American;
          the final close for European) and the worst-of finishes below strike, redemption is notional × final ÷ strike; otherwise 100% principal.
        </p>
        <p>
          Simplifications: no discounting, dividends, issuer credit risk, fees or volatility skew; all stocks share one volatility. The same random
          seed is reused when inputs change so comparisons are like-for-like; “Run new simulation” draws a fresh seed.
        </p>
      </div>
    </details>
  );
}
