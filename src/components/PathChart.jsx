import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine } from 'recharts';
import { Panel, Swatch } from './ui.jsx';
import { C, OUT_COL, TIPS } from '../config/content.js';

export default function PathChart({ p, res, pro }) {
  const stockWord = p.nAssets > 1 ? 'the weakest stock' : 'the stock';
  const yLo = Math.max(0, Math.floor(Math.min(res.yMin * 100, p.ki) / 10) * 10 - 5);
  const yHi = Math.ceil(Math.max(res.yMax * 100, p.ko) / 10) * 10 + 5;
  const obsTicks = res.schedule.map((s) => s.month);
  const xTicks = obsTicks.length > 12 ? obsTicks.filter((_, i) => i % 2 === 1) : obsTicks;
  const counts = [0, 0, 0];
  res.samples.forEach((s) => counts[s.out]++);

  return (
    <Panel
      title={pro ? 'Monte Carlo path visualizer' : '30 possible futures for ' + stockWord}
      tip={TIPS.paths2}
      sub={pro ? `Worst-of level (% of initial) for ${res.samples.length} sample paths` : `Price of ${stockWord} as a % of its starting price`}
      note={
        pro ? null : (
          <>
            Each line is one possible path for {stockWord}, starting at 100%. <b style={{ color: C.ko }}>Green</b> lines touched the green
            early-exit line on a check date, so the note ended and the line stops. <b style={{ color: C.safe }}>Blue</b> lines ran to the end
            and you got all your money back. <b style={{ color: C.loss }}>Red</b> lines fell through the red safety net and finished below the
            white conversion-price line — those are the futures where you would lose money.
          </>
        )
      }
      right={
        <div className="flex flex-wrap gap-3 text-[12px] text-slate-400">
          <Swatch color={C.ko} label={`${pro ? 'Knocked out' : 'Ended early'} ${counts[0]}`} />
          <Swatch color={C.safe} label={`${pro ? 'Matured safely' : 'Money back'} ${counts[1]}`} />
          <Swatch color={C.loss} label={`${pro ? 'Principal loss' : 'Got shares'} ${counts[2]}`} />
        </div>
      }
    >
      <div className="h-[330px]">
        <ResponsiveContainer>
          <LineChart data={res.rows} margin={{ top: 8, right: pro ? 82 : 112, left: -8, bottom: 4 }}>
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis dataKey="t" type="number" domain={[0, p.tenor]} ticks={xTicks} stroke={C.axis} tick={{ fontSize: 12 }} tickFormatter={(v) => v + 'm'} />
            <YAxis domain={[yLo, yHi]} stroke={C.axis} tick={{ fontSize: 12 }} tickFormatter={(v) => v + '%'} width={52} />
            {res.samples.map((s, i) => (
              <Line key={i} dataKey={'p' + i} dot={false} isAnimationActive={false} stroke={OUT_COL[s.out]}
                strokeWidth={s.out === 2 ? 1.6 : 1.2} strokeOpacity={s.out === 1 ? 0.55 : 0.8} connectNulls={false} />
            ))}
            <ReferenceLine y={p.ko} stroke={C.ko} strokeDasharray="6 4" strokeWidth={1.5}
              label={{ value: pro ? `KO ${p.ko}%` : `Early exit ${p.ko}%`, position: 'right', fill: C.ko, fontSize: 12 }} />
            <ReferenceLine y={p.strike} stroke={C.strike} strokeDasharray="2 3" strokeWidth={1.5}
              label={{ value: pro ? `Strike ${p.strike}%` : `Conversion ${p.strike}%`, position: 'right', fill: C.strike, fontSize: 12 }} />
            <ReferenceLine y={p.ki} stroke={C.loss} strokeDasharray="6 4" strokeWidth={1.5}
              label={{ value: pro ? `KI ${p.ki}%` : `Safety net ${p.ki}%`, position: 'right', fill: C.loss, fontSize: 12 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
