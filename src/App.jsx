import { useEffect, useMemo, useState } from 'react';
import { simulate, payoffCurve, minRho } from './engine/simulate.js';
import { DEFAULTS, DEFAULT_SEED, PRESETS } from './config/content.js';
import Header from './components/Header.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import Explainer from './components/Explainer.jsx';
import Verdict from './components/Verdict.jsx';
import { KpiRow, PercentileStrip } from './components/KpiRow.jsx';
import PathChart from './components/PathChart.jsx';
import PayoffChart from './components/PayoffChart.jsx';
import OutcomePanel from './components/OutcomePanel.jsx';
import CouponSchedule from './components/CouponSchedule.jsx';
import { RiskNotice, Glossary, Methodology } from './components/InfoSections.jsx';

const VIEW_KEY = 'fcn-view';

function loadView() {
  try {
    return localStorage.getItem(VIEW_KEY) === 'advisor';
  } catch {
    return false;
  }
}

export default function App() {
  const [p, setP] = useState({ ...DEFAULTS });
  const [preset, setPreset] = useState('base');
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [res, setRes] = useState(null);
  const [ms, setMs] = useState(0);
  const [busy, setBusy] = useState(false);
  const [pro, setPro] = useState(loadView);

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, pro ? 'advisor' : 'customer');
    } catch {
      /* storage unavailable – ignore */
    }
  }, [pro]);

  const set = (key) => (value) => {
    setP((q) => ({ ...q, [key]: value }));
    setPreset('custom');
  };

  const applyPreset = (key) => {
    setPreset(key);
    if (PRESETS[key]) setP((q) => ({ ...q, ...PRESETS[key].p }));
  };

  // Debounced re-simulation whenever terms or seed change
  useEffect(() => {
    setBusy(true);
    const t = setTimeout(() => {
      const t0 = performance.now();
      const r = simulate({ ...p, seed });
      setMs(Math.round(performance.now() - t0));
      setRes(r);
      setBusy(false);
    }, 120);
    return () => clearTimeout(t);
  }, [p, seed]);

  const payoff = useMemo(() => payoffCurve(p), [p]);

  const warnings = [];
  if (res?.rhoClamped)
    warnings.push(
      `Correlation of ${p.rho}% is not possible for ${p.nAssets} stocks (minimum ${(minRho(p.nAssets) * 100).toFixed(0)}%); simulated at ${(res.rhoUsed * 100).toFixed(1)}%.`,
    );
  if (p.ki > p.strike) warnings.push('The safety net is set above the conversion price: after it breaks, finishing between the two still returns all your money.');
  if (p.ko <= p.strike) warnings.push('The early-exit level is at or below the conversion price — an unusual structure.');

  return (
    <div className="min-h-screen">
      <Header p={p} pro={pro} setPro={setPro} preset={preset} applyPreset={applyPreset} onRerun={() => setSeed(Math.floor(Math.random() * 1e9))} />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <ControlPanel p={p} set={set} pro={pro} seed={seed} warnings={warnings} />

        <main className="space-y-5">
          {!res ? (
            <p className="text-slate-400">Running simulation…</p>
          ) : (
            <>
              <div className={'flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-slate-500 -mb-2 transition-opacity ' + (busy ? 'opacity-60' : '')}>
                <span>
                  {res.paths.toLocaleString()} simulated futures{pro ? ` · correlated GBM · ${ms} ms` : ''}
                </span>
                <span>Illustrative simulation — not a forecast, a price or investment advice</span>
              </div>

              {!pro && <Explainer p={p} res={res} />}
              <KpiRow p={p} res={res} pro={pro} />
              {pro ? <PercentileStrip res={res} /> : <Verdict p={p} res={res} />}

              <div className="grid gap-5 2xl:grid-cols-2">
                <PathChart p={p} res={res} pro={pro} />
                <PayoffChart p={p} payoff={payoff} pro={pro} />
              </div>

              <div className="grid gap-5 xl:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
                <OutcomePanel res={res} pro={pro} />
                <CouponSchedule p={p} res={res} pro={pro} />
              </div>

              <RiskNotice p={p} res={res} />
              <Glossary />
              {pro && <Methodology />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
