import { Panel } from './ui.jsx';
import { C } from '../config/content.js';
import { usd, pct } from '../lib/format.js';

const th = 'px-2.5 py-2 font-medium whitespace-nowrap';
const td = 'px-2.5 py-1.5';

export default function CouponSchedule({ p, res, pro }) {
  const per = p.freq === 1 ? 'month' : 'quarter';
  const expected = res.schedule.reduce((a, s) => a + s.exp, 0);

  return (
    <Panel
      title={pro ? 'Coupon cash-flow schedule' : 'Your coupon calendar'}
      sub={`${usd(res.cpn)} per ${per} · up to ${usd(res.cpn * res.nObs)} if held to the end · ${pro ? 'expected' : 'average'} ${usd(expected)}`}
      note={
        pro ? null : (
          <>
            Each row is a payment date. <b>Chance paid</b> is how likely the note is still running then — it falls over time because some notes
            end early. <b>Average</b> is the coupon you can expect on that date across all futures.
          </>
        )
      }
    >
      <div className="scroll max-h-[440px] overflow-y-auto rounded-lg border border-[#1c2940]">
        <table className="w-full text-[13px]">
          <thead className="sticky top-0 bg-[#132036] text-slate-400 text-left">
            <tr>
              <th className={th}>#</th>
              <th className={th}>Month</th>
              <th className={th + ' text-right'}>Coupon</th>
              <th className={th + ' text-right'}>{pro ? 'Cumulative' : 'Total so far'}</th>
              <th className={th + ' text-right'}>{pro ? 'P(paid)' : 'Chance paid'}</th>
              {pro && <th className={th + ' text-right'}>P(KO)</th>}
              <th className={th + ' text-right'}>{pro ? 'Expected' : 'Average'}</th>
            </tr>
          </thead>
          <tbody>
            {res.schedule.map((s) => (
              <tr key={s.o} className="border-t border-[#1a2639] hover:bg-[#13203a]">
                <td className={td + ' text-slate-500'}>{s.o}</td>
                <td className={td + ' whitespace-nowrap'}>
                  {s.month}
                  {s.final && <span className="ml-1.5 text-[11px] text-sky-300">{pro ? 'maturity' : 'final'}</span>}
                </td>
                <td className={td + ' text-right'}>{usd(s.coupon)}</td>
                <td className={td + ' text-right text-slate-300'}>{usd(s.cum)}</td>
                <td className={td + ' text-right'}>
                  <span className="inline-flex items-center gap-2 justify-end">
                    <span className="hidden 2xl:inline-block w-14 h-1.5 rounded bg-[#0a1322] overflow-hidden">
                      <span className="block h-full bg-sky-400" style={{ width: s.pPaid * 100 + '%' }} />
                    </span>
                    {pct(s.pPaid, 0)}
                  </span>
                </td>
                {pro && (
                  <td className={td + ' text-right'} style={{ color: !s.final && s.pKO > 0 ? C.ko : C.mute }}>
                    {s.final ? '—' : pct(s.pKO, 1)}
                  </td>
                )}
                <td className={td + ' text-right font-medium'}>{usd(s.exp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pro && (
        <p className="text-[12px] text-slate-500 mt-2">
          P(paid) is the chance the note is alive on that date. Autocall is tested on every observation before maturity; at maturity the note pays
          the final coupon plus principal or shares.
        </p>
      )}
    </Panel>
  );
}
