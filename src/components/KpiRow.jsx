import { Kpi } from './ui.jsx';
import { C, TIPS } from '../config/content.js';
import { usd, pct, signedPct } from '../lib/format.js';

export function KpiRow({ p, res, pro }) {
  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi
        label={pro ? 'Expected total return' : 'Average total return'}
        tip={TIPS.expRet}
        value={signedPct(res.meanRet)}
        color={res.meanRet >= 0 ? C.ko : C.loss}
        sub={
          pro
            ? `${usd(res.meanPay - p.notional)} on ${usd(p.notional)} · ≈${signedPct(res.annRet)} p.a.`
            : `${usd(res.meanPay - p.notional)} on ${usd(p.notional)}, averaged over good and bad futures.`
        }
      />
      <Kpi
        label={pro ? 'Early knock-out probability' : 'Chance it ends early'}
        tip={TIPS.pKO}
        value={pct(res.pKO, 0)}
        color={C.ko}
        sub={pro ? `Full principal at maturity ${pct(res.pSafe)}` : 'Money back plus coupons before the full term.'}
      />
      <Kpi
        label={pro ? 'Principal loss / share delivery' : 'Chance of receiving shares'}
        tip={TIPS.pLoss}
        value={pct(res.pLoss, 0)}
        color={C.loss}
        sub={
          pro
            ? `Net loss after coupons ${pct(res.pNeg)} · KI breached ${pct(res.pKI)}`
            : `You get shares worth less than you put in. Overall chance of losing money after coupons: ${pct(res.pNeg, 0)}.`
        }
      />
      <Kpi
        label={pro ? 'Expected holding period' : 'Average time invested'}
        tip={TIPS.hold}
        value={res.meanHold.toFixed(1) + ' mo'}
        sub={
          pro
            ? `of ${p.tenor} months maximum · ${((res.meanHold / p.tenor) * 100).toFixed(0)}% of tenor`
            : `Out of a maximum ${p.tenor} months — early exits bring money back sooner.`
        }
      />
    </div>
  );
}

/** Advisor-view percentile strip */
export function PercentileStrip({ res }) {
  const items = [
    ['5th percentile return', signedPct(res.p5)],
    ['Median return', signedPct(res.p50)],
    ['95th percentile return', signedPct(res.p95)],
    ['Worst simulated path', signedPct(res.worst)],
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl overflow-hidden border border-[#1c2940] bg-[#1c2940] text-[13px]">
      {items.map(([l, v]) => (
        <div key={l} className="bg-panel2 px-4 py-2.5">
          <div className="text-slate-500">{l}</div>
          <div className="text-[16px] font-semibold text-slate-200">{v}</div>
        </div>
      ))}
    </div>
  );
}
