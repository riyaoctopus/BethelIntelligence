// Below the md breakpoint the items glide left on a slow, looping marquee (pauses on touch/hover); from md up the
// caller's normal layout (`desktop`) is shown. `renderItem` draws one item for the marquee track.
export default function MobileMarquee({ items, renderItem, desktop, duration = 30, itemClass = '', gap = 'gap-3 pr-3', className = '', manual = false }) {
  if (manual) {
    // swipeable row: the visitor drags it left/right (snaps card by card); no automatic movement
    return (
      <>
        <div className="hidden md:contents">{desktop}</div>
        <div className={`no-scrollbar -mx-4 overflow-x-auto px-4 md:hidden ${className}`}>
          <ul className={`flex w-max snap-x snap-mandatory ${gap.replace(/\bpr-\S+/, '')} pr-4`}>
            {items.map((it, i) => <li key={i} className={`shrink-0 snap-start ${itemClass}`}>{renderItem(it, i)}</li>)}
          </ul>
        </div>
      </>
    );
  }
  return (
    <>
      <div className="hidden md:contents">{desktop}</div>
      <div className={`overflow-hidden md:hidden [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)] ${className}`}>
        <ul className={`flex w-max animate-marquee ${gap} active:[animation-play-state:paused] motion-reduce:animate-none`} style={{ animationDuration: `${duration}s`, animationDirection: 'reverse' }}>
          {[...items, ...items].map((it, i) => (
            <li key={i} aria-hidden={i >= items.length ? 'true' : undefined} className={`shrink-0 ${itemClass}`}>{renderItem(it, i % items.length)}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
