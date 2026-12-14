import { C, OUT_COL } from '../config/content.js';
import { usd, pct, signedPct, in100 } from '../lib/format.js';

/** "What this means for you" — simulation results in "out of 100" terms */
export default function Verdict({ p, res }) {
  const N = p.notional;
  const a = in100(res.pKO);
  let c = in100(res.pLoss);
  if (a + c > 100) c = 100 - a;
  const b = 100 - a - c;
  const dots = [...Array(a).fill(0), ...Array(b).fill(1), ...Array(c).fill(2)];
  const [riskLabel, riskColor] = res.pLoss < 0.1 ? ['Lower', C.ko] : res.pLoss < 0.25 ? ['Moderate', '#fbbf24'] : ['High', C.loss];
  const maxCoupons = res.cpn * res.nObs;

  return (
    <section className="rounded-xl bg-panel border border-[#1c2940] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h2 className="text-[19px] font-semibold">What this means for you</h2>
          <p className="text-[13.5px] text-slate-400 mt-0.5">
            We played out {res.paths.toLocaleString()} possible futures for these stocks. Here is how they ended, scaled to 100.
          </p>
        </div>
        <div className="rounded-lg border px-3 py-1.5 text-[13.5px]" style={{ borderColor: riskColor + '66', color: riskColor }}>
          Risk of receiving shares: <b>{riskLabel}</b>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)] items-start">
        <div>
          <div className="grid grid-cols-10 gap-[5px] max-w-[240px]" role="img"
            aria-label={`${a} ended early, ${b} ran full term, ${c} received shares, out of 100`}>
            {dots.map((o, i) => (
              <span key={i} className="aspect-square rounded-[3px]" style={{ background: OUT_COL[o] }} />
            ))}
          </div>
          <p className="text-[12px] text-slate-500 mt-2">Each square is 1 in 100 simulated futures.</p>
        </div>

        <ul className="space-y-3.5 text-[15px] leading-relaxed">
          <li className="flex gap-3">
            <span className="w-3 h-3 rounded-sm mt-1.5 flex-none" style={{ background: C.ko }} />
            <span>
              <b style={{ color: C.ko }}>About {a} in 100 ended early.</b> You got your {usd(N)} back plus coupons, typically after about{' '}
              {res.koAvgHold.toFixed(1)} months. You would then need to find a new place for your money.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="w-3 h-3 rounded-sm mt-1.5 flex-none" style={{ background: C.safe }} />
            <span>
              <b style={{ color: C.safe }}>About {b} in 100 ran the full {p.tenor} months with money back.</b> You got your {usd(N)} plus every
              coupon — {usd(maxCoupons)} in total income.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="w-3 h-3 rounded-sm mt-1.5 flex-none" style={{ background: C.loss }} />
            <span>
              <b style={{ color: C.loss }}>About {c} in 100 ended with shares instead of cash.</b>{' '}
              {c > 0 ? (
                <>
                  In those cases you ended, on average, {res.lossAvgRet < 0 ? 'down' : 'up'} <b>{pct(Math.abs(res.lossAvgRet), 0)}</b> (
                  {usd(N * res.lossAvgRet)}) even after counting your coupons.
                </>
              ) : (
                <>None of the simulated futures ended this way, but it can still happen.</>
              )}
            </span>
          </li>
        </ul>
      </div>

      <div className="grid gap-px mt-5 rounded-lg overflow-hidden border border-[#1c2940] bg-[#1c2940] sm:grid-cols-3 text-[14px]">
        <Stat label="Best you can do" value={'+' + usd(maxCoupons)} color={C.ko} note="All coupons; you never earn more, even if stocks soar." />
        <Stat label="Typical result (middle outcome)" value={`${signedPct(res.p50)} · ${usd(N * res.p50)}`} note="Half of futures did better, half did worse." />
        <Stat label="Bad case (1 in 20 is worse)" value={`${signedPct(res.p5)} · ${usd(N * res.p5)}`} color={res.p5 < 0 ? C.loss : C.ko}
          note="You can lose more than this in a severe fall." />
      </div>
    </section>
  );
}

function Stat({ label, value, color, note }) {
  return (
    <div className="bg-panel2 p-3">
      <div className="text-slate-400 text-[13px]">{label}</div>
      <div className="text-[18px] font-semibold" style={{ color: color || '#f1f5f9' }}>
        {value}
      </div>
      <div className="text-[12.5px] text-slate-500">{note}</div>
    </div>
  );
}
