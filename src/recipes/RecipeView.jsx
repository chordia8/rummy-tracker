import { useState, useEffect, useRef } from "react";
import { recipeData } from "./data";
import { display, num, RADIUS } from "../theme";
import { Screen, Content, TopBar, Group, Button, Icon } from "../ui";

// ─── TIME FORMATS ─────────────────────────────────────────────────────────────

// Step length: "5 min", "90 sec" → "1 min 30 sec"
function formatDuration(seconds) {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  if (m === 0) return `${s} sec`;
  if (s === 0) return `${m} min`;
  return `${m} min ${s} sec`;
}
// Countdown: "4:05"
function clock(seconds) {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// ─── TIMER (stateless display, state lives in RecipeView) ─────────────────────

function TimerButton({ stepId, duration, timerState, onTimerAction, t }) {
  const { timeLeft, running, done } = timerState;
  const progress = 1 - timeLeft / duration;
  const R = 13;
  const circumference = 2 * Math.PI * R;
  const paused = !running && !done && timeLeft < duration;
  const tone = done ? { bg: t.greenSoft, fg: t.green, border: t.green }
    : running ? { bg: t.blueSoft, fg: t.blue, border: t.blue }
    : { bg: t.card, fg: t.ink, border: t.lineStrong };
  const label = done ? "Done. Tap to reset"
    : running ? `${clock(timeLeft)} left, tap to pause`
    : paused ? `Paused at ${clock(timeLeft)}, tap to resume`
    : `Start ${formatDuration(duration)} timer`;

  return (
    <button type="button" className="press" onClick={() => onTimerAction(stepId)} style={{
      display: "inline-flex", alignItems: "center", gap: 10, marginTop: 14,
      background: tone.bg, border: `1px solid ${tone.border}`, borderRadius: RADIUS.button,
      padding: "6px 14px 6px 6px", minHeight: 48, cursor: "pointer",
      fontSize: 15, fontWeight: 600, color: tone.fg, ...num,
    }}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="17" cy="17" r={R} fill="none" stroke={t.line} strokeWidth="3" />
        {(running || paused || done) && (
          <circle cx="17" cy="17" r={R} fill="none" stroke={tone.border} strokeWidth="3"
            strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round" transform="rotate(-90 17 17)" style={{ transition: "stroke-dashoffset 1s linear" }} />
        )}
        <g transform="translate(9 9)" stroke={tone.fg} fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          {done ? <path d="M3 8.5l3.2 3.2L13 5" /> : running ? <path d="M6 4v8M10 4v8" /> : <path d="M5.5 3.5l7 4.5-7 4.5z" fill={tone.fg} />}
        </g>
      </svg>
      {label}
    </button>
  );
}

// ─── RUNNING TIMERS BAR ───────────────────────────────────────────────────────

function ActiveTimersBar({ timerStates, steps, onTimerAction, t }) {
  const running = steps.filter(s => s.duration && timerStates[s.id]?.running);
  if (running.length === 0) return null;
  return (
    <div style={{ position: "sticky", top: 0, zIndex: 20, background: t.inkFill, color: t.onInkFill, paddingTop: "env(safe-area-inset-top)" }}>
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "8px 12px", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <Icon name="timer" size={18} style={{ opacity: 0.8 }} />
        {running.map(step => (
          <button key={step.id} type="button" className="press" onClick={() => onTimerAction(step.id)} aria-label={`Pause ${step.title}`} style={{
            display: "flex", alignItems: "center", gap: 8, minHeight: 36, padding: "0 10px",
            background: "transparent", border: `1px solid ${t.mode === "dark" ? "rgba(13,20,17,0.25)" : "rgba(255,255,255,0.28)"}`,
            borderRadius: 8, color: t.onInkFill, fontSize: 14, fontWeight: 600, cursor: "pointer",
          }}>
            <span style={{ maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{step.title}</span>
            <span style={{ ...display(18, 750) }}>{clock(timerStates[step.id].timeLeft)}</span>
            <Icon name="pause" size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── RECIPE PARTS ─────────────────────────────────────────────────────────────

function CheckItem({ label, t }) {
  const [checked, setChecked] = useState(false);
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={() => setChecked(!checked)} style={{
      display: "flex", alignItems: "flex-start", gap: 12, width: "100%", textAlign: "left",
      padding: "8px 0", background: "none", border: "none", cursor: "pointer", color: checked ? t.muted : t.body,
    }}>
      <span style={{
        width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: -1,
        border: `1.5px solid ${checked ? t.green : t.lineStrong}`, background: checked ? t.green : t.card,
        display: "flex", alignItems: "center", justifyContent: "center", color: t.mode === "dark" ? t.table : "#fff",
      }}>
        {checked && <Icon name="check" size={16} stroke={2.6} />}
      </span>
      <span style={{ fontSize: 16, lineHeight: 1.35, textDecoration: checked ? "line-through" : "none" }}>{label}</span>
    </button>
  );
}

function GatherSection({ gather, t, scaleIngredient }) {
  const scale = scaleIngredient || (x => x);
  return (
    <div style={{ marginTop: 6 }}>
      {[["Ingredients", gather.ingredients, true], ["Equipment", gather.equipment, false]].map(([label, items, scaled]) => (
        <div key={label} style={{ marginTop: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 650, color: t.muted, marginBottom: 2 }}>{label}</div>
          {items.map((item, i) => <CheckItem key={i} label={scaled ? scale(item) : item} t={t} />)}
        </div>
      ))}
    </div>
  );
}

function PrepSection({ prep, t }) {
  return (
    <Group t={t} style={{ padding: "12px 16px 8px", marginBottom: 10 }}>
      <div style={{ fontSize: 17, fontWeight: 650, color: t.ink }}>Before you start</div>
      <div style={{ fontSize: 14, color: t.muted, marginTop: 2 }}>Do these first so cooking runs without pauses.</div>
      <div style={{ marginTop: 6 }}>
        {prep.map((item, i) => <CheckItem key={i} label={item} t={t} />)}
      </div>
    </Group>
  );
}

function StepCard({ step, index, expanded, onToggle, timerState, onTimerAction, t, scaleIngredient }) {
  const hasTimer = !!step.duration;
  const timerRunning = hasTimer && timerState?.running;
  const timerDone = hasTimer && timerState?.done;
  const bodyId = `step-${step.id}`;

  return (
    <Group t={t} style={{ border: `1px solid ${timerRunning ? t.blue : t.line}` }}>
      <button type="button" onClick={onToggle} aria-expanded={expanded} aria-controls={bodyId} style={{
        display: "flex", alignItems: "center", gap: 14, width: "100%", textAlign: "left",
        padding: "14px 14px 14px 16px", minHeight: 60, background: "none", border: "none", cursor: "pointer", color: t.ink,
      }}>
        <span style={{ width: 26, flexShrink: 0, display: "flex", justifyContent: "center", color: timerRunning ? t.blue : t.ink }}>
          {index === 0 ? <Icon name="gather" size={24} /> : <span style={{ ...display(28) }}>{index}</span>}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 17, fontWeight: 650, lineHeight: 1.25 }}>{step.title}</span>
          {!expanded && hasTimer && (
            <span style={{ display: "block", fontSize: 14, marginTop: 2, fontWeight: timerRunning || timerDone ? 600 : 400, color: timerRunning ? t.blue : timerDone ? t.green : t.muted, ...num }}>
              {timerRunning ? `${clock(timerState.timeLeft)} left` : timerDone ? "Timer done" : formatDuration(step.duration)}
            </span>
          )}
        </span>
        <Icon name="down" size={20} style={{ color: t.muted, transition: "transform 160ms", transform: expanded ? "rotate(180deg)" : "none" }} />
      </button>

      {expanded && (
        <div id={bodyId} style={{ padding: "0 16px 16px" }}>
          <p style={{ margin: 0, color: t.body, fontSize: 16, lineHeight: 1.55 }}>{step.instruction}</p>
          {step.gather && <GatherSection gather={step.gather} t={t} scaleIngredient={scaleIngredient} />}
          {step.tip && (
            <div style={{ display: "flex", gap: 10, marginTop: 14, padding: "10px 12px", background: t.sunk, borderRadius: RADIUS.input, color: t.body, fontSize: 15, lineHeight: 1.45 }}>
              <Icon name="tip" size={18} style={{ color: t.muted, marginTop: 1 }} />
              <span>{step.tip}</span>
            </div>
          )}
          {hasTimer && (
            <TimerButton stepId={step.id} duration={step.duration} timerState={timerState} onTimerAction={onTimerAction} t={t} />
          )}
        </div>
      )}
    </Group>
  );
}

function OverviewList({ overview, t }) {
  return (
    <Group t={t} style={{ marginBottom: 16 }}>
      {overview.map((item, i) => (
        <div key={i} className="row" style={{ display: "flex", gap: 12, padding: "10px 16px", alignItems: "baseline" }}>
          <span style={{ ...display(18, 750), color: t.muted, width: 18, flexShrink: 0, textAlign: "right" }}>{i + 1}</span>
          <span style={{ fontSize: 15, lineHeight: 1.45, color: t.body }}>
            <span style={{ fontWeight: 650, color: t.ink }}>{item.step}. </span>{item.summary}
          </span>
        </div>
      ))}
    </Group>
  );
}

// ─── ALARM SOUND ─────────────────────────────────────────────────────────────
// Shared AudioContext reused across calls — iOS requires resume() from user gesture

let sharedAudioCtx = null;

function getAudioCtx() {
  if (!sharedAudioCtx) sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return sharedAudioCtx;
}

function unlockAudioCtx() {
  try {
    const ctx = getAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch { /* audio unavailable */ }
}

function playAlarm() {
  try {
    const ctx = getAudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    const beepTones = [880, 1100, 880, 1100];
    beepTones.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.25;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.4, start + 0.02);
      gain.gain.linearRampToValueAtTime(0, start + 0.2);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  } catch { /* audio unavailable */ }
}

// ─── RECIPE VIEW ──────────────────────────────────────────────────────────────

const STAT_LABELS = { "⏱": "Time", "🍽": "Serves", "💪": "Protein" };

export function RecipeView({ t, onBack, recipe }) {
  const r = recipe || recipeData;

  // Servings scaler
  const baseServings = r.baseServings || parseInt(r.stats.find(([i]) => i === "🍽")?.[1]) || 2;
  const [servings, setServings] = useState(baseServings);
  const scale = servings / baseServings;

  // Scale a quantity string like "1 cup", "2 tbsp", "½", "3", "1 package" etc.
  const scaleAmount = (str) => {
    if (scale === 1) return str;
    const fracMap = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 0.333, "⅔": 0.667, "⅛": 0.125 };
    const match = str.match(/^(\d+)?\s*([¼½¾⅓⅔⅛])?(.*)$/);
    if (match) {
      const whole = match[1] ? parseInt(match[1]) : 0;
      const frac = match[2] ? fracMap[match[2]] : 0;
      const rest = match[3] || "";
      if (whole > 0 || frac > 0) {
        const n = (whole + frac) * scale;
        let formatted;
        if (Number.isInteger(n)) formatted = String(n);
        else if (Math.abs(n - Math.round(n * 4) / 4) < 0.01) {
          const rounded = Math.round(n * 4) / 4;
          const w = Math.floor(rounded);
          const f = rounded - w;
          const fracOut = { 0.25: "¼", 0.5: "½", 0.75: "¾", 0.333: "⅓", 0.667: "⅔" }[Math.round(f * 12) / 12] || "";
          formatted = (w > 0 ? String(w) : "") + fracOut;
          if (!formatted) formatted = rounded.toFixed(1);
        } else {
          formatted = (Math.round(n * 4) / 4).toFixed(1).replace(/\.0$/, "");
        }
        return formatted + rest;
      }
    }
    return str;
  };

  const scaleIngredient = (ingredient) => {
    if (scale === 1) return ingredient;
    return ingredient.replace(/^[\d¼½¾⅓⅔⅛][^\w]*/, (match) => scaleAmount(match));
  };

  // All steps expanded by default
  const [expandedSteps, setExpandedSteps] = useState(() => new Set(r.steps.map(s => s.id)));
  const [showOverview, setShowOverview] = useState(false);

  // Timer state lifted here so timers persist across step expansions
  const [timerStates, setTimerStates] = useState(() => {
    const init = {};
    r.steps.forEach(s => {
      if (s.duration) init[s.id] = { timeLeft: s.duration, running: false, done: false };
    });
    return init;
  });
  const audioUnlockedRef = useRef(false);

  const unlockAudio = () => {
    if (audioUnlockedRef.current) return;
    unlockAudioCtx();
    audioUnlockedRef.current = true;
  };

  const [toast, setToast] = useState(null); // { title, stepNum }
  const toastTimerRef = useRef(null);
  // Tick all running timers
  useEffect(() => {
    const showToast = (stepId) => {
      const step = r.steps.find(s => s.id === stepId);
      const stepNum = r.steps.indexOf(step);
      setToast({ title: step.title, stepNum });
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToast(null), 5000);
    };
    const tick = setInterval(() => {
      setTimerStates(prev => {
        const next = { ...prev };
        let changed = false;
        Object.keys(next).forEach(id => {
          const ts = next[id];
          if (ts.running && ts.timeLeft > 0) {
            next[id] = { ...ts, timeLeft: ts.timeLeft - 1 };
            changed = true;
          } else if (ts.running && ts.timeLeft <= 0) {
            next[id] = { ...ts, running: false, done: true, timeLeft: 0 };
            changed = true;
            playAlarm();
            setTimeout(() => showToast(parseInt(id)), 0);
          }
        });
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [r.steps]);

  const handleTimerAction = (stepId) => {
    unlockAudio();
    setTimerStates(prev => {
      const ts = prev[stepId];
      const step = r.steps.find(s => s.id === stepId);
      if (ts.done) return { ...prev, [stepId]: { timeLeft: step.duration, running: false, done: false } };
      return { ...prev, [stepId]: { ...ts, running: !ts.running } };
    });
  };

  const allExpanded = expandedSteps.size === r.steps.length;
  const toggleAll = () => {
    if (allExpanded) setExpandedSteps(new Set());
    else setExpandedSteps(new Set(r.steps.map(s => s.id)));
  };
  const toggleStep = (id) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const stepBtn = { width: 32, height: 32, borderRadius: 8, border: `1px solid ${t.lineStrong}`, background: t.card, color: t.ink, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 };

  return (
    <Screen t={t}>
      {/* Toast when a timer finishes */}
      {toast && (
        <div role="status" style={{ position: "fixed", top: "calc(env(safe-area-inset-top) + 12px)", left: "50%", transform: "translateX(-50%)", zIndex: 999, animation: "toastIn 0.25s ease-out", pointerEvents: "none", width: "min(92vw, 420px)" }}>
          <div style={{ background: t.card, border: `1px solid ${t.green}`, borderRadius: RADIUS.card, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, boxShadow: t.sheetShadow.replace("-8px", "8px") }}>
            <span style={{ width: 32, height: 32, borderRadius: "50%", background: t.green, color: t.mode === "dark" ? t.table : "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon name="check" size={20} stroke={2.6} />
            </span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: t.green }}>Step {toast.stepNum} timer done</div>
              <div style={{ fontSize: 16, fontWeight: 650, color: t.ink }}>{toast.title}</div>
            </div>
          </div>
        </div>
      )}

      <TopBar t={t} onBack={onBack} sticky={false} />
      <ActiveTimersBar timerStates={timerStates} steps={r.steps} onTimerAction={handleTimerAction} t={t} />

      <Content style={{ paddingTop: 12 }}>
        <h1 style={{ ...display(40), margin: 0, color: t.ink }}>{r.title.split(" with")[0]}</h1>
        <p style={{ margin: "8px 0 0", fontSize: 16, color: t.muted, lineHeight: 1.4 }}>{r.subtitle}</p>

        {/* Facts: time / serves (scalable) / protein */}
        <Group t={t} style={{ display: "flex", marginTop: 18 }}>
          {r.stats.map(([icon, label], i) => (
            <div key={icon} style={{ flex: icon === "🍽" ? 1.35 : 1, padding: "10px 12px 12px", borderLeft: i ? `1px solid ${t.line}` : "none", minWidth: 0 }}>
              <div style={{ fontSize: 13, color: t.muted, marginBottom: 4 }}>{STAT_LABELS[icon] || ""}</div>
              {icon === "🍽" ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button type="button" className="press" aria-label="Fewer servings" onClick={() => setServings(s => Math.max(1, s - 1))} style={stepBtn}><Icon name="minus" size={16} /></button>
                  <span style={{ ...display(26), minWidth: 18, textAlign: "center" }} aria-live="polite">{servings}</span>
                  <button type="button" className="press" aria-label="More servings" onClick={() => setServings(s => Math.min(20, s + 1))} style={stepBtn}><Icon name="plus" size={16} /></button>
                </div>
              ) : (
                <div style={{ ...display(26), whiteSpace: "nowrap" }}>
                  {label.replace("~", "").replace(/ ?(min|g protein)$/, "")}
                  <span style={{ fontFamily: "inherit", fontStretch: "100%", fontSize: 14, fontWeight: 500, color: t.muted, marginLeft: 3 }}>{icon === "⏱" ? "min" : "g"}</span>
                </div>
              )}
            </div>
          ))}
        </Group>

        <div style={{ display: "flex", gap: 8, margin: "16px 0 12px" }}>
          <Button t={t} size="sm" icon="list" active={showOverview} onClick={() => setShowOverview(v => !v)} aria-expanded={showOverview}>Overview</Button>
          <Button t={t} size="sm" icon={allExpanded ? "collapse" : "expand"} onClick={toggleAll}>{allExpanded ? "Collapse all" : "Expand all"}</Button>
        </div>

        {r.cookedIn && (
          <p style={{ margin: "0 0 12px", fontSize: 14, color: t.muted }}>Last time it took {r.cookedIn} min.</p>
        )}

        {showOverview && <OverviewList overview={r.overview} t={t} />}

        {r.prep && <PrepSection prep={r.prep} t={t} />}

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {r.steps.map((step, i) => (
            <StepCard
              key={step.id}
              step={step}
              index={i}
              expanded={expandedSteps.has(step.id)}
              onToggle={() => toggleStep(step.id)}
              timerState={step.duration ? timerStates[step.id] : null}
              onTimerAction={handleTimerAction}
              t={t}
              scaleIngredient={scaleIngredient}
            />
          ))}
        </div>

        <p style={{ ...display(30), color: t.muted, margin: "32px 0 0", textAlign: "center" }}>Enjoy your meal.</p>
      </Content>
    </Screen>
  );
}
