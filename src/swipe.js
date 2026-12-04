import { useEffect, useRef } from "react";

// Swipe right anywhere = back, swipe left = forward. Ignores swipes that start on
// something that handles horizontal drags itself: text fields, horizontally
// scrolling tables, anything marked data-noswipe (the position chart), or while a
// bottom sheet is open.
const MIN_DX = 70;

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

export function useSwipeNav(onBack, onForward) {
  const handlers = useRef({ onBack, onForward });
  useEffect(() => { handlers.current = { onBack, onForward }; });

  useEffect(() => {
    let start = null;
    const down = e => {
      start = e.touches.length === 1 && !blocked(e.target)
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY, at: Date.now() }
        : null;
    };
    const up = e => {
      if (!start) return;
      const p = e.changedTouches[0];
      const dx = p.clientX - start.x, dy = p.clientY - start.y;
      const quick = Date.now() - start.at < 700;
      start = null;
      if (!quick || Math.abs(dx) < MIN_DX || Math.abs(dx) < 2 * Math.abs(dy)) return;
      if (window.getSelection?.().toString()) return;
      const { onBack: b, onForward: f } = handlers.current;
      (dx > 0 ? b : f)?.();
    };
    const cancel = () => { start = null; };
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchend", up, { passive: true });
    window.addEventListener("touchcancel", cancel, { passive: true });
    return () => {
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchend", up);
      window.removeEventListener("touchcancel", cancel);
    };
  }, []);
}
