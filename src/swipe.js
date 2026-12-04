import { useEffect, useRef } from "react";

// Swipe right anywhere = back, swipe left = forward. The page follows the finger,
// then slides off while the next page slides in from the other side (like the
// iOS back swipe). A short or slow drag springs back. Ignores swipes that start
// on something that handles horizontal drags itself: text fields, horizontally
// scrolling tables, anything marked data-noswipe (the position chart), or while
// a bottom sheet is open.

const OUT_MS = 180;
const IN_MS = 240;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

function blocked(target) {
  if (document.querySelector('[role="dialog"]')) return true;
  for (let el = target; el && el !== document.body; el = el.parentElement) {
    if (el.dataset?.noswipe !== undefined) return true;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return true;
    if (el.scrollWidth > el.clientWidth + 1) {
      const ox = getComputedStyle(el).overflowX;
      if (ox === "auto" || ox === "scroll") return true;
    }
  }
  return false;
}

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Leave no transform behind: it would break position: fixed inside the page.
function settle(el, transform, ms, done) {
  el.style.transition = ms ? `transform ${ms}ms ${EASE}, opacity ${ms}ms ${EASE}` : "none";
  el.style.transform = transform;
  el.style.opacity = "";
  const end = () => {
    clearTimeout(timer);
    el.removeEventListener("transitionend", end);
    if (done) done();
  };
  const timer = setTimeout(end, ms + 60);
  if (ms) el.addEventListener("transitionend", end);
  else end();
}

function clear(el) {
  el.style.transition = el.style.transform = el.style.opacity = el.style.boxShadow = "";
}

// pageRef: the element holding the current screen. Returns enter(), which the
// parent calls in a layout effect after the screen changes to slide the new page in.
export function useSwipeNav(pageRef, { canBack, canForward, onBack, onForward }) {
  const latest = useRef({});
  useEffect(() => { latest.current = { canBack, canForward, onBack, onForward }; });
  const entering = useRef(0); // +1 = new page enters from the left (went back), -1 from the right

  useEffect(() => {
    let s = null; // drag state
    const width = () => window.innerWidth || 375;

    const down = e => {
      s = e.touches.length === 1 && !blocked(e.target)
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, lock: null, lastX: e.touches[0].clientX, lastT: e.timeStamp, v: 0 }
        : null;
    };

    const move = e => {
      if (!s) return;
      const p = e.touches[0];
      const dx = p.clientX - s.x, dy = p.clientY - s.y;
      if (!s.lock) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        s.lock = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
        if (s.lock === "y") { s = null; return; }
      }
      e.preventDefault(); // horizontal drag: don't scroll the page
      const dt = e.timeStamp - s.lastT;
      if (dt > 0) s.v = 0.7 * ((p.clientX - s.lastX) / dt) + 0.3 * s.v;
      s.lastX = p.clientX; s.lastT = e.timeStamp;
      s.dx = dx;
      const el = pageRef.current;
      if (!el || reducedMotion()) return;
      const { canBack: b, canForward: f } = latest.current;
      const allowed = dx > 0 ? b : f;
      const shown = allowed ? dx : dx * 0.2; // nowhere to go: rubber band
      el.style.transition = "none";
      el.style.transform = `translate3d(${shown}px,0,0)`;
      el.style.boxShadow = "0 0 24px rgba(0,0,0,0.12)";
    };

    const up = () => {
      if (!s) return;
      const { dx, v, lock } = s;
      s = null;
      if (lock !== "x") return;
      const el = pageRef.current;
      const { canBack: b, canForward: f, onBack, onForward } = latest.current;
      const dir = dx > 0 ? 1 : -1;
      const allowed = dir > 0 ? b : f;
      const flung = Math.abs(v) > 0.45 && Math.sign(v) === dir && Math.abs(dx) > 30;
      const go = allowed && (Math.abs(dx) > width() * 0.33 || flung);
      const nav = dir > 0 ? onBack : onForward;

      if (!el || reducedMotion()) {
        if (el) clear(el);
        if (go) nav();
        return;
      }
      if (!go) { settle(el, "translate3d(0,0,0)", 200, () => clear(el)); return; }
      settle(el, `translate3d(${dir * width()}px,0,0)`, OUT_MS, () => {
        entering.current = dir;
        el.style.transition = "none";
        el.style.opacity = "0";
        nav();
      });
    };

    const cancel = () => {
      if (s?.lock === "x" && pageRef.current) settle(pageRef.current, "translate3d(0,0,0)", 200, () => clear(pageRef.current));
      s = null;
    };

    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", up, { passive: true });
    window.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
      window.removeEventListener("touchcancel", cancel);
    };
  }, [pageRef]);

  // New page slides in a short way from the side the old one left from.
  return function enter() {
    const el = pageRef.current, dir = entering.current;
    entering.current = 0;
    if (!el || !dir) return;
    el.style.transition = "none";
    el.style.transform = `translate3d(${-dir * 28}%,0,0)`;
    el.style.opacity = "0.4";
    el.getBoundingClientRect(); // commit the start position
    el.style.transition = `transform ${IN_MS}ms ${EASE}, opacity ${IN_MS}ms ${EASE}`;
    el.style.transform = "translate3d(0,0,0)";
    el.style.opacity = "1";
    setTimeout(() => clear(el), IN_MS + 60);
  };
}
