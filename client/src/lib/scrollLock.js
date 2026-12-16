// Locks page scrolling (menus, sheets, photo viewer). It sets overflow on <html>, not <body>: the page already clips
// horizontal overflow on <html>, so a hidden <body> would become its own scroll box and take the sticky header with it.
let locks = 0;
export function lockScroll(kind = 'menu') {
  if (locks++ === 0) { document.documentElement.style.overflow = 'hidden'; document.documentElement.dataset.locked = kind; }
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--locks === 0) { document.documentElement.style.overflow = ''; delete document.documentElement.dataset.locked; }
  };
}
