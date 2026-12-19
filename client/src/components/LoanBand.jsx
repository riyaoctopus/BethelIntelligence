import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Landmark, ShieldCheck } from 'lucide-react';
import Img from './Img.jsx';
import MobileMarquee from './MobileMarquee.jsx';

const FALLBACK = { 'LIFE INSURANCE': ShieldCheck, 'LIC FINANCIAL ADVISOR': BadgeCheck };
const rateOf = (loans) => {
  const m = loans.items.map((l) => /(\d+(?:\.\d+)?)%/.exec(l.text || '')).find(Boolean);
  return m ? m[1] : null;
};
const Cta = ({ className = '' }) => <Link to="/home-loans" className={`btn-accent ${className}`}>Home loan details <ArrowRight size={16} aria-hidden="true" /></Link>;
const Eyebrow = ({ children }) => <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-400"><Landmark size={16} aria-hidden="true" />{children}</p>;
const Mark = ({ l, size = 18 }) => {
  const I = FALLBACK[l.title] || ShieldCheck;
  return <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-brand-800"><I size={size} className="text-accent-500" aria-hidden="true" />{l.title}</span>;
};

// Home-loan band: partner logos beside a working EMI calculator.
const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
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
  const Slider = ({ label, value, set, min, max, step, out }) => (
    <label className="block">
      <span className="flex items-center justify-between text-sm font-semibold text-white/80"><span>{label}</span><span className="rounded-md bg-white/10 px-2 py-0.5 font-bold text-accent-400">{out}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-2 h-2 w-full cursor-pointer accent-accent-500" />
    </label>
  );
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-6 text-white shadow-2xl shadow-brand-900/30 sm:p-10">
      <span className="pointer-events-none absolute -left-16 -bottom-20 h-64 w-64 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
      <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <div>
          <Eyebrow>{loans.title}</Eyebrow>
          <h3 className="mt-3 font-display text-2xl font-bold leading-snug sm:text-3xl">{loanLine}</h3>
          <div className="mt-6">
            <MobileMarquee items={loans.items} duration={22} gap="gap-2.5 pr-2.5" itemClass="w-36"
              renderItem={(l) => <Link to="/home-loans" aria-label={l.title} className="grid h-12 place-items-center overflow-hidden rounded-xl bg-white px-4 py-2 shadow-md">{l.logo ? <Img src={l.logo} alt={l.title} className="max-h-7 max-w-[75%] object-contain" /> : <Mark l={l} size={16} />}</Link>}
              desktop={(
                <ul className="grid w-full grid-cols-2 gap-2.5">
                  {loans.items.map((l) => (
                    <li key={l.title}><Link to="/home-loans" className="grid h-12 place-items-center overflow-hidden rounded-xl bg-white px-4 py-2 shadow-md transition hover:-translate-y-0.5 sm:h-14">{l.logo ? <Img src={l.logo} alt={l.title} className="max-h-7 max-w-[68%] object-contain sm:max-h-8" /> : <Mark l={l} size={16} />}</Link></li>
                  ))}
                </ul>
              )} />
          </div>
          <Cta className="mt-6" />
        </div>
        <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md md:block sm:p-6">
          <p className="font-display text-lg font-bold">Estimate your monthly EMI</p>
          <div className="mt-4 grid items-center gap-5 sm:grid-cols-[auto_1fr]">
            <div className="relative mx-auto h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(255 255 255 / .15)" strokeWidth="12" />
                <circle cx="60" cy="60" r="52" fill="none" stroke="#f28c28" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${C * share} ${C}`} style={{ transition: 'stroke-dasharray .5s' }} />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-[0.65rem] uppercase tracking-widest text-white/60">Monthly EMI</p><p className="font-display text-xl font-extrabold text-accent-400">{inr(emi)}</p></div></div>
            </div>
            <div className="space-y-4">
              <Slider label="Loan amount" value={lakh} set={setLakh} min={10} max={500} step={5} out={lakh >= 100 ? `₹${(lakh / 100).toFixed(2).replace(/\.?0+$/, '')} Cr` : `₹${lakh} L`} />
              <Slider label="Interest rate" value={rate} set={setRate} min={6.5} max={14} step={0.05} out={`${rate.toFixed(2)}%`} />
              <Slider label="Tenure" value={yrs} set={setYrs} min={1} max={30} step={1} out={`${yrs} yrs`} />
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-white/10 p-3"><dt className="text-white/60">Total interest</dt><dd className="font-bold">{inr(total - P)}</dd></div>
            <div className="rounded-xl bg-white/10 p-3"><dt className="text-white/60">Total payable</dt><dd className="font-bold">{inr(total)}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-white/55">Indicative figures only. The final rate depends on the lender and your profile.</p>
        </div>
      </div>
    </div>
  );
}
