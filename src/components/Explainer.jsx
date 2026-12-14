import { useState } from 'react';
import { C } from '../config/content.js';
import { usd } from '../lib/format.js';

/** Plain-English walkthrough of the note, filled in with the current terms */
export default function Explainer({ p, res }) {
  const [open, setOpen] = useState(true);
  const N = p.notional;
  const american = p.kiType === 'american';
  const per = p.freq === 1 ? 'month' : 'quarter';
  const stocks = p.nAssets === 1 ? 'one stock' : p.nAssets + ' stocks';
  const exampleLevel = Math.max(30, Math.min(p.ki, p.strike) - 20);
  const exampleValue = (N * exampleLevel) / p.strike;

  const steps = [
    {
      title: 'You invest',
      color: C.acc,
      body: (
        <>
          You put in <b>{usd(N)}</b> for up to <b>{p.tenor} months</b>. The note is linked to {stocks}
          {p.nAssets > 1 && (
            <>
              , and <b>only the weakest one</b> decides your result
            </>
          )}
          .
        </>
      ),
    },
    {
      title: 'You collect a fixed coupon',
      color: C.ko,
      body: (
        <>
          You receive <b>{usd(res.cpn)} every {per}</b> ({p.coupon}% a year) while the note is running — whether the stocks go up or down.
        </>
      ),
    },
    {
      title: 'It may end early',
      color: C.ko,
      body: (
        <>
          On each {per}ly check, if {p.nAssets > 1 ? 'every stock is' : 'the stock is'} at or above <b>{p.ko}%</b> of its starting price, the
          note ends: you get your <b>{usd(N)} back</b> plus that coupon.
        </>
      ),
    },
    {
      title: 'At the end',
      color: C.loss,
      body: (
        <>
          If the weakest stock never closed below the <b>{p.ki}% safety net</b>
          {american ? ' on any day' : ' on the final day'}, you get <b>{usd(N)} back</b>. If it did and finishes below <b>{p.strike}%</b>, you
          get shares instead — e.g. a stock ending at {exampleLevel}% gives you shares worth about <b>{usd(exampleValue)}</b> (coupons are still
          yours).
        </>
      ),
    },
  ];

  return (
    <section className="rounded-xl border border-[#23406a] bg-gradient-to-b from-[#10213a] to-[#101a2b] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-1">
        <h2 className="text-[19px] font-semibold">How this note works, in plain English</h2>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
          className="min-h-[36px] px-3 rounded-md text-[13px] text-sky-300 hover:bg-[#17243a]">
          {open ? 'Hide' : 'Show'}
        </button>
      </div>
      {open && (
        <>
          <p className="text-[14px] text-slate-400 mb-4">
            In short: you trade some of the stock market's upside, and some protection on the downside, for a steady, known income.
          </p>
          <ol className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-lg bg-[#0b1424] border border-[#1c2940] p-3.5">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-6 rounded-full grid place-items-center text-[13px] font-bold text-slate-950 flex-none" style={{ background: s.color }}>
                    {i + 1}
                  </span>
                  <h3 className="font-semibold text-[15px]">{s.title}</h3>
                </div>
                <p className="text-[14px] leading-relaxed text-slate-300">{s.body}</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
