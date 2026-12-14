import { useEffect, useState } from 'react';

/** "?" bubble that shows a definition on hover / keyboard focus / tap */
export function Info({ text }) {
  return (
    <span className="tip" tabIndex={0} aria-label={text}>
      ?<span className="tipbox" role="tooltip">{text}</span>
    </span>
  );
}

/** Plain-English helper line under a control */
export function Hint({ tech, text }) {
  if (!text) return null;
  return (
    <p className="text-[12.5px] leading-snug text-slate-400 mb-1">
      {tech && <span className="text-slate-500">{tech} · </span>}
      {text}
    </p>
  );
}

/** Slider + numeric input */
export function Field({ id, label, tip, tech, hint, value, min, max, step, unit, prefix, onChange, display }) {
  const [txt, setTxt] = useState(String(value));
  useEffect(() => setTxt(String(value)), [value]);

  const commit = () => {
    let v = parseFloat(String(txt).replace(/[^0-9.\-]/g, ''));
    if (Number.isNaN(v)) {
      setTxt(String(value));
      return;
    }
    v = Math.min(max, Math.max(min, Math.round(v / step) * step));
    v = +v.toFixed(4);
    setTxt(String(v));
    onChange(v);
  };

  return (
    <div className="py-2">
      <div className="flex items-center justify-between gap-2 mb-1">
        <label htmlFor={id} className="flex items-center gap-1.5 text-[13.5px] text-slate-200 font-medium">
          {label}
          <Info text={tip} />
        </label>
        <div className="flex items-center rounded-md bg-[#0a1322] border border-[#26344d] px-2 focus-within:border-sky-400">
          {prefix && <span className="text-slate-500 text-sm">{prefix}</span>}
          <input
            aria-label={label + ' value'}
            className="w-[78px] bg-transparent text-right text-[15px] py-1 outline-none text-slate-100"
            value={txt}
            inputMode="decimal"
            onChange={(e) => setTxt(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
          {unit && <span className="text-slate-500 text-sm pl-1">{unit}</span>}
        </div>
      </div>
      <Hint tech={tech} text={hint} />
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
      <div className="flex justify-between text-[11px] text-slate-500 -mt-1">
        <span>{display ? display(min) : min}</span>
        <span>{display ? display(max) : max}</span>
      </div>
    </div>
  );
}

/** Segmented single-choice control */
export function Seg({ label, tip, tech, hint, options, value, onChange }) {
  return (
    <div className="py-2">
      <div className="flex items-center gap-1.5 text-[13.5px] text-slate-200 font-medium mb-1">
        {label}
        <Info text={tip} />
      </div>
      <Hint tech={tech} text={hint} />
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#0a1322] border border-[#22304a]">
        {options.map((o) => {
          const on = o.v === value;
          return (
            <button
              key={String(o.v)}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.v)}
              className={
                'flex-1 min-h-[36px] px-2 rounded-md text-sm font-medium transition-colors ' +
                (on ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:bg-[#17243a]')
              }
            >
              {o.l}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Group({ title, children }) {
  return (
    <section className="border-t border-[#1f2c42] pt-3 mt-3 first:border-0 first:mt-0 first:pt-0">
      <h3 className="text-[12.5px] font-semibold text-sky-300/90 mb-1">{title}</h3>
      {children}
    </section>
  );
}

/** "How to read this" callout */
export function Note({ children }) {
  return (
    <div className="flex gap-2.5 rounded-lg bg-sky-400/[0.07] border border-sky-400/20 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-slate-300 mb-4">
      <svg className="flex-none mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
      <div>
        <span className="font-semibold text-sky-200">How to read this: </span>
        {children}
      </div>
    </div>
  );
}

export function Panel({ title, tip, sub, note, children, right }) {
  return (
    <section className="rounded-xl bg-panel border border-[#1c2940] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="text-[17px] font-semibold flex items-center gap-2">
            {title}
            {tip && <Info text={tip} />}
          </h2>
          {sub && <p className="text-[13px] text-slate-400 mt-0.5">{sub}</p>}
        </div>
        {right}
      </div>
      {note && <Note>{note}</Note>}
      {children}
    </section>
  );
}

export function Kpi({ label, tip, value, sub, color }) {
  return (
    <div className="rounded-xl bg-panel border border-[#1c2940] p-4">
      <div className="flex items-center gap-1.5 text-[13px] text-slate-400">
        {label}
        <Info text={tip} />
      </div>
      <div className="font-display text-[30px] sm:text-[34px] font-semibold leading-tight mt-1" style={{ color: color || '#e2e8f0' }}>
        {value}
      </div>
      <div className="text-[13px] text-slate-400 mt-0.5 leading-snug">{sub}</div>
    </div>
  );
}

/** Small coloured line used in chart legends */
export function Swatch({ color, label }) {
  return (
    <span className="flex items-center gap-1.5">
      <i className="inline-block w-3 h-[3px] rounded" style={{ background: color }} />
      {label}
    </span>
  );
}
