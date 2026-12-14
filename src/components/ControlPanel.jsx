import { Field, Seg, Group } from './ui.jsx';
import { TIPS, HINTS } from '../config/content.js';
import { usd } from '../lib/format.js';

const percent = (v) => v + '%';

export default function ControlPanel({ p, set, pro, seed, warnings }) {
  // In customer view show the plain-English hint and the technical term; advisor view stays compact
  const H = (k) => (pro ? null : HINTS[k]);
  const T = (term) => (pro ? null : term);

  return (
    <aside className="rounded-xl bg-panel2 border border-[#1c2940] p-4 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
      {!pro && (
        <p className="text-[13px] text-slate-400 mb-3 pb-3 border-b border-[#1f2c42]">
          These are the terms of the note. Hover or tap{' '}
          <span className="tip" style={{ verticalAlign: '-3px' }}>
            ?
          </span>{' '}
          for the technical definition.
        </p>
      )}

      <Group title="Your investment">
        <Field id="notional" label="Investment amount" tech={T('Notional')} hint={H('notional')} tip={TIPS.notional}
          value={p.notional} min={10000} max={1000000} step={5000} prefix="$" onChange={set('notional')} display={usd} />
        <Seg label="Maximum term (months)" tech={T('Tenor')} hint={H('tenor')} tip={TIPS.tenor} value={p.tenor} onChange={set('tenor')}
          options={[3, 6, 9, 12, 18, 24].map((v) => ({ v, l: String(v) }))} />
      </Group>

      <Group title="Your income">
        <Field id="coupon" label="Fixed coupon (per year)" tech={T('Coupon rate')} hint={H('coupon')} tip={TIPS.coupon}
          value={p.coupon} min={2} max={30} step={0.25} unit="%" onChange={set('coupon')} display={percent} />
        <Seg label="Paid and checked" tech={T('Observation frequency')} hint={H('freq')} tip={TIPS.freq} value={p.freq} onChange={set('freq')}
          options={[{ v: 1, l: 'Monthly' }, { v: 3, l: 'Quarterly' }]} />
      </Group>

      <Group title="Stocks and price levels">
        <Seg label="Number of stocks" tech={T('Worst-of basket')} hint={H('nAssets')} tip={TIPS.nAssets} value={p.nAssets} onChange={set('nAssets')}
          options={[1, 2, 3, 4].map((v) => ({ v, l: String(v) }))} />
        <Field id="ko" label="Early-exit level" tech={T('Knock-out / autocall')} hint={H('ko')} tip={TIPS.ko}
          value={p.ko} min={95} max={115} step={1} unit="%" onChange={set('ko')} display={percent} />
        <Field id="strike" label="Conversion price" tech={T('Strike')} hint={H('strike')} tip={TIPS.strike}
          value={p.strike} min={60} max={100} step={1} unit="%" onChange={set('strike')} display={percent} />
        <Field id="ki" label="Safety-net level" tech={T('Knock-in barrier')} hint={H('ki')} tip={TIPS.ki}
          value={p.ki} min={50} max={90} step={1} unit="%" onChange={set('ki')} display={percent} />
        <Seg label="Safety net is checked" tech={T('American / European')} hint={H('kiType')} tip={TIPS.ki} value={p.kiType} onChange={set('kiType')}
          options={[{ v: 'american', l: 'Every day' }, { v: 'european', l: 'Final day only' }]} />
        {!pro && <p className="text-[12px] text-slate-500 mt-1">All levels are a % of each stock's starting price.</p>}
      </Group>

      <Group title="Market conditions">
        <Field id="vol" label="Stock price swings" tech={T('Implied volatility')} hint={H('vol')} tip={TIPS.vol}
          value={p.vol} min={10} max={90} step={1} unit="%" onChange={set('vol')} display={percent} />
        <Field id="rho" label="How closely stocks move together" tech={T('Correlation')} hint={H('rho')} tip={TIPS.rho}
          value={p.rho} min={-20} max={95} step={1} unit="%" onChange={set('rho')} display={percent} />
      </Group>

      {pro && (
        <details className="border-t border-[#1f2c42] mt-3 pt-3">
          <summary className="cursor-pointer text-[12px] font-semibold text-slate-400 min-h-[32px] flex items-center">Model assumptions</summary>
          <Field id="drift" label="Stock drift μ (p.a.)" tip={TIPS.drift} value={p.drift} min={-40} max={30} step={1} unit="%" onChange={set('drift')} display={percent} />
          <Seg label="Simulated paths" tip={TIPS.paths} value={p.paths} onChange={set('paths')}
            options={[500, 1000, 2000].map((v) => ({ v, l: v.toLocaleString() }))} />
          <p className="text-[12px] text-slate-500 mt-1">Seed {seed} · daily steps (21 per month)</p>
        </details>
      )}

      {warnings.length > 0 && (
        <div className="mt-3 rounded-lg border border-rose-400/30 bg-rose-400/10 p-3 text-[13px] text-rose-200 space-y-1">
          {warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}
    </aside>
  );
}
