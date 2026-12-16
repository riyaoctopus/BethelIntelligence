import Reveal from './Reveal.jsx';
import RevealText from './RevealText.jsx';

export default function SectionHeading({ eyebrow, title, text, center = true, light = false, as: Tag = 'h2' }) {
  return (
    <Reveal className={`${center ? 'mx-auto text-center' : ''} max-w-3xl`}>
      {eyebrow && <p className={`eyebrow ${center ? 'justify-center after:h-0.5 after:w-8 after:bg-accent-500' : ''}`}>{eyebrow}</p>}
      <RevealText as={Tag} className={`section-title mt-3 ${light ? '!text-white' : ''}`} text={title} />
      <span className={`mt-4 block h-1 w-16 rounded bg-accent-500 ${center ? 'mx-auto' : ''}`} />
      {text && <p className={`mt-5 text-base leading-relaxed ${light ? 'text-white/80' : 'text-slate-600'}`}>{text}</p>}
    </Reveal>
  );
}
