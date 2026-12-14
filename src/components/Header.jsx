import { PRESETS } from '../config/content.js';

export default function Header({ p, pro, setPro, preset, applyPreset, onRerun }) {
  const american = p.kiType === 'american';
  const freqName = p.freq === 1 ? 'monthly' : 'quarterly';

  return (
    <header className="border-b border-[#1c2940] bg-[#0c1524]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] sm:text-[32px] font-bold leading-[1.05]">Fixed Coupon Note simulator</h1>
          <p className="text-slate-400 text-[14px] mt-1.5">
            {pro ? (
              <>
                {p.tenor}M worst-of {p.nAssets} · {p.coupon.toFixed(1)}% p.a. paid {freqName} · KO {p.ko}% · strike {p.strike}% · KI {p.ki}%{' '}
                {american ? 'American' : 'European'} · σ {p.vol}% · ρ {p.rho}%
              </>
            ) : (
              <>
                See how a fixed-income note linked to {p.nAssets === 1 ? 'one stock' : p.nAssets + ' stocks'} could play out. Change the terms
                on the left and every result updates.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col text-[12px] text-slate-400 gap-1">
            View
            <div role="radiogroup" aria-label="View" className="flex gap-1 p-1 rounded-lg bg-[#101a2b] border border-[#2a3a55]">
              {[
                [false, 'Customer'],
                [true, 'Advisor'],
              ].map(([v, l]) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={pro === v}
                  onClick={() => setPro(v)}
                  className={'min-h-[34px] px-3 rounded-md text-[14px] font-medium ' + (pro === v ? 'bg-slate-200 text-slate-950' : 'text-slate-300 hover:bg-[#17243a]')}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col text-[12px] text-slate-400 gap-1">
            Scenario preset
            <select
              value={preset}
              onChange={(e) => applyPreset(e.target.value)}
              className="min-h-[44px] rounded-lg bg-[#101a2b] border border-[#2a3a55] px-3 text-[15px] text-slate-100"
            >
              {Object.entries(PRESETS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
              {preset === 'custom' && <option value="custom">Custom</option>}
            </select>
          </label>

          <button
            type="button"
            onClick={onRerun}
            className="min-h-[44px] px-4 rounded-lg bg-sky-400 text-slate-950 font-semibold hover:bg-sky-300 flex items-center gap-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            Run new simulation
          </button>
        </div>
      </div>
    </header>
  );
}
