import { ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from 'recharts';
import { Panel, Swatch } from './ui.jsx';
import { C, TIPS, tooltipStyle } from '../config/content.js';

const SERIES_NAMES = {
  stock: 'Owning the stock directly',
  noBreach: 'Note · safety net held',
  breach: 'Note · safety net broke',
  euro: 'Note total return',
};

export default function PayoffChart({ p, payoff, pro }) {
  const american = p.kiType === 'american';
  const cap = payoff.cap;
  const stockWord = p.nAssets > 1 ? 'the weakest stock' : 'the stock';

  return (
    <Panel
      title={pro ? 'Payoff at maturity' : 'What you get back at the end'}
      tip={TIPS.payoff}
      sub={pro ? 'Total return vs. final worst-of performance, if not autocalled' : `Your total return depending on where ${stockWord} finishes (if the note runs the full term)`}
      note={
        pro ? null : (
          <>
            Find how much {stockWord} has risen or fallen along the bottom, then read your return up the side. The flat line shows your return{' '}
            <b>stops at the coupons (+{cap.toFixed(1)}%)</b> however high stocks go.{' '}
            {american ? (
              <>
                The <b style={{ color: C.loss }}>red</b> line is what happens if the safety net broke at any point: below the conversion price,
                you lose as the stock falls, cushioned by your coupons.
              </>
            ) : (
              <>Below the safety net, your return drops sharply: you lose as the stock falls, cushioned by your coupons.</>
            )}{' '}
            The grey dotted line is what owning the stock directly would give you — unlimited upside, but no income and no safety net.
          </>
        )
      }
    >
      <div className="h-[330px]">
        <ResponsiveContainer>
          <ComposedChart data={payoff.data} margin={{ top: 22, right: 16, left: -8, bottom: 4 }}>
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis dataKey="x" type="number" domain={[-60, 40]} ticks={[-60, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40]} stroke={C.axis}
              tick={{ fontSize: 12 }} tickFormatter={(v) => (v > 0 ? '+' : '') + v + '%'} />
            <YAxis stroke={C.axis} tick={{ fontSize: 12 }} tickFormatter={(v) => v + '%'} width={52} domain={[-75, 45]} ticks={[-75, -50, -25, 0, 25]} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(v) => `${pro ? 'Worst-of' : 'Stock'} ${v > 0 ? '+' : ''}${v}%`}
              formatter={(v, n) => [v == null ? '—' : (+v).toFixed(1) + '%', SERIES_NAMES[n] || n]}
            />
            <ReferenceLine y={0} stroke="#3a4b66" />
            <ReferenceLine y={cap} stroke={C.ko} strokeDasharray="4 4"
              label={{ value: `${pro ? 'Coupon cap' : 'Max return'} +${cap.toFixed(1)}%`, position: 'insideTopLeft', fill: C.ko, fontSize: 12, dy: -18 }} />
            <ReferenceLine x={p.strike - 100} stroke={C.strike} strokeDasharray="2 3"
              label={{ value: `${pro ? 'Strike' : 'Conversion'} ${p.strike}%`, position: 'insideBottom', fill: C.strike, fontSize: 12, dy: -4 }} />
            <ReferenceLine x={p.ki - 100} stroke={C.loss} strokeDasharray="6 4"
              label={{ value: `${pro ? 'KI' : 'Safety net'} ${p.ki}%`, position: 'insideTop', fill: C.loss, fontSize: 12, dy: 4 }} />
            <Line dataKey="stock" dot={false} isAnimationActive={false} stroke="#64748b" strokeDasharray="3 3" strokeWidth={1.2} />
            {american ? (
              <>
                <Line dataKey="breach" dot={false} isAnimationActive={false} stroke={C.loss} strokeWidth={2.2} />
                <Line dataKey="noBreach" dot={false} isAnimationActive={false} stroke={C.safe} strokeWidth={2.6} connectNulls={false} />
              </>
            ) : (
              <Line dataKey="euro" dot={false} isAnimationActive={false} stroke={C.acc} strokeWidth={2.6} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-slate-400 mt-2">
        {american ? (
          <>
            <Swatch color={C.safe} label="Safety net held: money back + coupons" />
            <Swatch color={C.loss} label="Safety net broke during the term" />
          </>
        ) : (
          <Swatch color={C.acc} label="Note total return (safety net checked on the final day)" />
        )}
        <Swatch color="#64748b" label="Owning the stock directly" />
      </div>
    </Panel>
  );
}
