import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, IndianRupee, Percent, CalendarClock } from 'lucide-react';

const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const fmtLoan = (l) => (l >= 100 ? `₹${(l / 100).toFixed(2).replace(/\.?0+$/, '')} Cr` : `₹${l} L`);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// A light EMI calculator: sliders with typed values on the left, a result card with a split bar on the right.
function Field({ icon: Icon, label, value, onChange, min, max, step, shown, unit, parse }) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5 text-sm font-bold text-brand-800">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-50 text-accent-600"><Icon size={17} aria-hidden="true" /></span>{label}
        </span>
        <label className="flex items-center gap-1.5 rounded-xl border border-brand-100 bg-brand-50 px-3 py-1.5 font-display text-base font-extrabold text-brand-800 focus-within:border-accent-500">
          <input aria-label={label} inputMode="decimal" value={shown} onChange={(e) => { const v = parse(e.target.value); if (!Number.isNaN(v)) onChange(clamp(v, min, max)); }} className="w-16 bg-transparent text-right outline-none" />
          <span className="text-xs font-bold text-slate-500">{unit}</span>
        </label>
      </div>
      <input type="range" aria-label={`${label} slider`} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="emi-range mt-4 w-full" style={{ '--p': `${((value - min) / (max - min)) * 100}%` }} />
      <div className="mt-1 flex justify-between text-[0.68rem] font-semibold text-slate-400"><span>{min}{unit === 'L' ? ' L' : unit === '%' ? '%' : ' yr'}</span><span>{max}{unit === 'L' ? ' L' : unit === '%' ? '%' : ' yrs'}</span></div>
    </div>
  );
}

export default function EmiCalculator({ defaultRate = 8.5 }) {
  const [lakh, setLakh] = useState(60);
  const [rate, setRate] = useState(defaultRate);
  const [yrs, setYrs] = useState(20);
  const P = lakh * 1e5;
  const r = rate / 12 / 100;
  const n = yrs * 12;
  const emi = (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  const total = emi * n;
  const interest = total - P;
  const pPct = Math.round((P / total) * 100);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:gap-7">
      <div className="space-y-4">
        <Field icon={IndianRupee} label="Loan amount" unit="L" value={lakh} onChange={setLakh} min={10} max={500} step={5} shown={String(lakh)} parse={(s) => (s === '' ? 0 : parseFloat(s))} />
        <Field icon={Percent} label="Interest rate" unit="%" value={rate} onChange={setRate} min={6.5} max={14} step={0.05} shown={rate.toFixed(2)} parse={(s) => (s === '' ? 0 : parseFloat(s))} />
        <Field icon={CalendarClock} label="Loan tenure" unit="yrs" value={yrs} onChange={setYrs} min={1} max={30} step={1} shown={String(yrs)} parse={(s) => (s === '' ? 0 : parseInt(s, 10))} />
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-[linear-gradient(150deg,#fff8ef,#ffffff)] p-6 shadow-xl shadow-brand-900/10 ring-1 ring-accent-100 sm:p-7">
        <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-accent-500/15 blur-2xl" aria-hidden="true" />
        <p className="relative flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-accent-600"><Calculator size={15} aria-hidden="true" />Your monthly EMI</p>
        <p className="relative mt-2 font-display text-4xl font-extrabold text-brand-800 sm:text-5xl" aria-live="polite">{inr(emi)}<span className="ml-1 text-base font-bold text-slate-400">/ month</span></p>
        <p className="relative mt-1 text-sm text-slate-500">on a {fmtLoan(lakh)} loan at {rate.toFixed(2)}% for {yrs} years</p>

        <div className="relative mt-6" role="img" aria-label={`Principal ${pPct} percent, interest ${100 - pPct} percent`}>
          <div className="flex h-4 overflow-hidden rounded-full bg-accent-100">
            <span className="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-500 transition-[width] duration-500" style={{ width: `${pPct}%` }} />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5 text-brand-700"><span className="h-2.5 w-2.5 rounded-full bg-brand-600" />Principal {pPct}%</span>
            <span className="flex items-center gap-1.5 text-accent-600"><span className="h-2.5 w-2.5 rounded-full bg-accent-500" />Interest {100 - pPct}%</span>
          </div>
        </div>

        <dl className="relative mt-6 divide-y divide-brand-100 rounded-2xl border border-brand-100 bg-white text-sm">
          <div className="flex items-center justify-between px-4 py-3"><dt className="text-slate-500">Principal amount</dt><dd className="font-bold text-brand-800">{inr(P)}</dd></div>
          <div className="flex items-center justify-between px-4 py-3"><dt className="text-slate-500">Total interest</dt><dd className="font-bold text-accent-600">{inr(interest)}</dd></div>
          <div className="flex items-center justify-between px-4 py-3"><dt className="font-semibold text-brand-800">Total payable</dt><dd className="font-display text-base font-extrabold text-brand-800">{inr(total)}</dd></div>
        </dl>
        <Link to="/contact-us" className="btn-accent relative mt-6 w-full justify-center">Get this loan arranged <ArrowRight size={16} aria-hidden="true" /></Link>
        <p className="relative mt-3 text-center text-xs text-slate-400">Indicative figures only. The final rate depends on the lender and your profile.</p>
      </div>
    </div>
  );
}
