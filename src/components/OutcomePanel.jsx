import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Panel } from './ui.jsx';
import { C, tooltipStyle } from '../config/content.js';
import { pct } from '../lib/format.js';

export default function OutcomePanel({ res, pro }) {
  const outcomes = [
    { name: pro ? 'Early knock-out' : 'Ended early — money back + coupons', v: res.pKO, c: C.ko },
    { name: pro ? 'Full principal at maturity' : 'Ran full term — money back + coupons', v: res.pSafe, c: C.safe },
    { name: pro ? 'Loss / share conversion' : 'Received shares — loss on your money', v: res.pLoss, c: C.loss },
  ];

  return (
    <Panel
      title={pro ? 'Outcome distribution' : 'How the futures ended'}
      sub={`Across ${res.paths.toLocaleString()} simulated ${pro ? 'notes' : 'futures'}`}
      note={pro ? null : 'Longer bars mean more likely. Green and blue are the outcomes where you get all your money back; red is where you receive shares worth less than you invested.'}
    >
      <div className="space-y-3">
        {outcomes.map((o) => (
          <div key={o.name}>
            <div className="flex justify-between gap-3 text-[14px] mb-1">
              <span className="text-slate-300">{o.name}</span>
              <span className="font-semibold" style={{ color: o.c }}>{pct(o.v)}</span>
            </div>
            <div className="h-3 rounded-full bg-[#0a1322] overflow-hidden">
              <div className="h-full rounded-full transition-all duration-300" style={{ width: o.v * 100 + '%', background: o.c }} />
            </div>
          </div>
        ))}
      </div>

      <h3 className="text-[14px] font-semibold mt-6 mb-1 text-slate-300">{pro ? 'Total return distribution' : 'Spread of total returns'}</h3>
      <p className="text-[12.5px] text-slate-500 mb-2">
        {pro
          ? 'Share of paths in each return bucket (lower edge shown)'
          : 'Each bar is the share of futures that ended with that return. Bars on the left in red are losses — the further left, the bigger the loss.'}
      </p>
      <div className="h-[190px]">
        <ResponsiveContainer>
          <BarChart data={res.hist} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis dataKey="label" stroke={C.axis} tick={{ fontSize: 11 }} interval="preserveStartEnd" minTickGap={6} />
            <YAxis stroke={C.axis} tick={{ fontSize: 11 }} tickFormatter={(v) => v + '%'} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: '#ffffff0d' }}
              formatter={(v) => [(+v).toFixed(1) + '% of futures', 'Share']}
              labelFormatter={(l, pl) => (pl && pl[0] ? `Return ${(pl[0].payload.lo * 100).toFixed(0)}% to ${(pl[0].payload.hi * 100).toFixed(0)}%` : l)}
            />
            <Bar dataKey="pct" isAnimationActive={false} radius={[3, 3, 0, 0]}>
              {res.hist.map((h, i) => (
                <Cell key={i} fill={h.hi <= 0 ? C.loss : h.lo >= 0 ? C.ko : '#94a3b8'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
