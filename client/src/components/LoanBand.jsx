import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Home, Landmark, ShieldCheck } from 'lucide-react';
import Img from './Img.jsx';

const FALLBACK = { 'LIFE INSURANCE': ShieldCheck, 'LIC FINANCIAL ADVISOR': BadgeCheck };
const rateOf = (loans) => {
  const m = loans.items.map((l) => /(\d+(?:\.\d+)?)%/.exec(l.text || '')).find(Boolean);
  return m ? m[1] : null;
};
const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

// The lenders circle a home: each logo rides the ring and stays upright. Hovering holds it still.
function BankOrbit({ banks }) {
  return (
    <div className="orbit relative mx-auto aspect-square w-full max-w-[23rem]">
      <span className="absolute inset-[13%] rounded-full border border-dashed border-white/30" aria-hidden="true" />
      <span className="absolute inset-[27%] rounded-full border border-white/10" aria-hidden="true" />
      {/* a spark running the inner ring the other way */}
      <span className="orbit-back absolute inset-[27%]" aria-hidden="true"><span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-400 shadow-[0_0_14px_4px_rgb(242_140_40/0.7)]" /></span>

      <Link to="/home-loans" aria-label="Home loan details" className="group absolute inset-[34%] grid place-items-center rounded-full bg-gradient-to-br from-accent-400 to-accent-600 shadow-[0_0_0_10px_rgb(242_140_40/0.16),0_0_50px_rgb(242_140_40/0.55)]">
        <Home className="h-2/5 w-2/5 text-white transition duration-300 group-hover:scale-110" strokeWidth={1.8} aria-hidden="true" />
      </Link>

      <ul className="orbit-spin pointer-events-none absolute inset-0">
        {banks.map((b, i) => {
          const a = (i / banks.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <li key={b.title} className="pointer-events-auto absolute h-[27%] w-[27%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + 37 * Math.cos(a)}%`, top: `${50 + 37 * Math.sin(a)}%` }}>
              <Link to="/home-loans" aria-label={b.title} className="orbit-back grid h-full w-full place-items-center overflow-hidden rounded-full bg-white p-[9%] shadow-xl ring-4 ring-white/15">
                <Img src={b.logo} alt={b.title} className="max-h-[60%] max-w-full object-contain" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Slider({ label, value, set, min, max, step, out }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-sm font-semibold text-slate-600"><span>{label}</span><span className="rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-700">{out}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="loan-range mt-2.5 w-full" style={{ '--fill': `${((value - min) / (max - min)) * 100}%` }} />
    </label>
  );
}

// Home-loan band: the lending partners in orbit beside a working EMI calculator.
export default function LoanBand({ loans, loanLine }) {
  const [lakh, setLakh] = useState(50);
  const [rate, setRate] = useState(Number(rateOf(loans)) || 8.5);
  const [yrs, setYrs] = useState(20);
  const P = lakh * 1e5;
  const r = rate / 12 / 100;
  const n = yrs * 12;
  const emi = (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  const total = emi * n;
  const share = P / total;
  const C = 2 * Math.PI * 52;
  const banks = loans.items.filter((l) => l.logo);
  const extras = loans.items.filter((l) => !l.logo);
  const amount = lakh >= 100 ? `₹${(lakh / 100).toFixed(2).replace(/\.?0+$/, '')} Cr` : `₹${lakh} L`;

  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-6 text-white shadow-2xl shadow-brand-900/30 sm:p-10">
      <span className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(circle_at_20%_55%,#000,transparent_60%)]" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-24 -left-20 -z-10 h-72 w-72 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />

      <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        <div className="text-center">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-400"><Landmark size={16} aria-hidden="true" />{loans.title}</p>
          <h3 className="mx-auto mt-3 max-w-md font-display text-2xl font-bold leading-snug sm:text-3xl">{loanLine}</h3>
          <div className="mt-6"><BankOrbit banks={banks} /></div>
          <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
            {extras.map((l) => {
              const Icon = FALLBACK[l.title] || ShieldCheck;
              return <li key={l.title} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wide"><Icon size={15} className="text-accent-400" aria-hidden="true" />{l.title}</li>;
            })}
          </ul>
          <Link to="/home-loans" className="btn-accent mt-6">Home loan details <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>

        <div className="hidden rounded-3xl bg-white p-6 text-brand-800 shadow-2xl shadow-black/30 md:block sm:p-8">
          <p className="font-display text-xl font-bold">Estimate your monthly EMI</p>
          <div className="mt-5 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
            <div className="relative mx-auto h-44 w-44">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#e6ecf8" strokeWidth="11" />
                <circle cx="60" cy="60" r="52" fill="none" stroke="#f28c28" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${C * share} ${C}`} style={{ transition: 'stroke-dasharray .5s' }} />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-[0.65rem] font-semibold uppercase tracking-widest text-slate-500">Monthly EMI</p><p className="font-display text-2xl font-extrabold text-brand-800">{inr(emi)}</p></div></div>
            </div>
            <div className="space-y-5">
              <Slider label="Loan amount" value={lakh} set={setLakh} min={10} max={500} step={5} out={amount} />
              <Slider label="Interest rate" value={rate} set={setRate} min={6.5} max={14} step={0.05} out={`${rate.toFixed(2)}%`} />
              <Slider label="Tenure" value={yrs} set={setYrs} min={1} max={30} step={1} out={`${yrs} yrs`} />
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-slate-200 text-sm">
            {[['Loan amount', inr(P), 'bg-accent-500'], ['Total interest', inr(total - P), 'bg-slate-300'], ['Total payable', inr(total), 'bg-brand-600']].map(([k, v, dot]) => (
              <div key={k} className="bg-surface p-3"><dt className="flex items-center gap-1.5 text-xs text-slate-500"><span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />{k}</dt><dd className="mt-1 break-words font-bold">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-slate-500">Indicative figures only. The final rate depends on the lender and your profile.</p>
        </div>
      </div>
    </div>
  );
}
