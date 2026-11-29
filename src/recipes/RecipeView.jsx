import { useState, useEffect, useRef } from "react";
import { recipeData } from "./data";

// ─── SHARED UTILS ─────────────────────────────────────────────────────────────

function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = seconds % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

// ─── TIMER (stateless display, state lives in parent) ─────────────────────────

export function TimerButton({ stepId, duration, timerState, onTimerAction, t }) {
  const { timeLeft, running, done } = timerState;
  const progress = 1 - timeLeft / duration;
  const circumference = 2 * Math.PI * 18;
  const btnBg = done ? t.successBg : running ? t.tipBg : t.bgAlt;
  const btnBorder = done ? t.successBorder : running ? t.gold : t.inputBorder;
  const btnColor = done ? t.successText : running ? t.tipText : t.textBody;

  return (
    <button onClick={() => onTimerAction(stepId)} style={{
      display: "flex", alignItems: "center", gap: "10px",
      background: btnBg, border: `2px solid ${btnBorder}`,
      borderRadius: "40px", padding: "8px 16px 8px 10px",
      cursor: "pointer", fontFamily: "inherit", fontSize: "14px",
      fontWeight: 600, color: btnColor, transition: "all 0.2s", marginTop: "10px",
    }}>
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="18" fill="none" stroke={t.border} strokeWidth="3" />
        <circle cx="20" cy="20" r="18" fill="none" stroke={btnBorder} strokeWidth="3"
          strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
          strokeLinecap="round" transform="rotate(-90 20 20)"
          style={{ transition: "stroke-dashoffset 1s linear" }} />
        <text x="20" y="20" textAnchor="middle" dominantBaseline="central"
          fontSize="9" fontWeight="700" fill={btnColor} fontFamily="inherit">
          {done ? "✓" : formatTime(timeLeft)}
        </text>
      </svg>
      {done ? "Done! Reset" : running ? "Tap to pause" : `Start ${formatTime(duration)} timer`}
    </button>
  );
}

// ─── ACTIVE TIMERS BAR ────────────────────────────────────────────────────────

export function ActiveTimersBar({ timerStates, steps, onTimerAction, t }) {
  const running = steps.filter(s => s.duration && timerStates[s.id]?.running);
  if (running.length === 0) return null;
  return (
    <div style={{
      position: "sticky", top: 0, zIndex: 20,
      background: t.tipBg, borderBottom: `2px solid ${t.tipBorder}`,
      padding: "10px 16px", display: "flex", gap: "10px", flexWrap: "wrap",
      alignItems: "center",
    }}>
      <span style={{ fontSize: "12px", fontWeight: 700, color: t.tipText, textTransform: "uppercase", letterSpacing: "0.06em" }}>⏱ Running</span>
      {running.map(step => {
        const ts = timerStates[step.id];
        return (
          <div key={step.id} onClick={() => onTimerAction(step.id)} style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: t.bgCard, border: `1px solid ${t.gold}`,
            borderRadius: "20px", padding: "5px 12px", cursor: "pointer",
            fontSize: "13px", fontWeight: 600, color: t.tipText,
          }}>
            <span>{step.title}</span>
            <span style={{ color: t.accent, fontVariantNumeric: "tabular-nums" }}>{formatTime(ts.timeLeft)}</span>
            <span style={{ fontSize: "11px", color: t.textMuted }}>⏸</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── RECIPE COMPONENTS ────────────────────────────────────────────────────────

export function CheckItem({ label, t }) {
  const [checked, setChecked] = useState(false);
  return (
    <div onClick={() => setChecked(!checked)} style={{
      display: "flex", alignItems: "flex-start", gap: "8px",
      padding: "4px 0", cursor: "pointer", opacity: checked ? 0.45 : 1, transition: "opacity 0.2s",
    }}>
      <div style={{
        minWidth: "18px", height: "18px", borderRadius: "4px",
        border: `2px solid ${checked ? t.successBorder : t.inputBorder}`,
        background: checked ? t.successBorder : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginTop: "1px", transition: "all 0.2s",
      }}>
        {checked && <span style={{ color: "#fff", fontSize: "11px", fontWeight: 800 }}>✓</span>}
      </div>
      <span style={{ fontSize: "13px", color: t.textBody, lineHeight: 1.4, textDecoration: checked ? "line-through" : "none" }}>{label}</span>
    </div>
  );
}

export function GatherSection({ gather, t, scaleIngredient }) {
  const scale = scaleIngredient || (x => x);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "10px" }}>
      {[["🛒 Ingredients", gather.ingredients], ["🍳 Equipment", gather.equipment]].map(([label, items]) => (
        <div key={label}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: t.accent, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>{label}</div>
          {items.map((item, i) => <CheckItem key={i} label={label.includes("Ingredients") ? scale(item) : item} t={t} />)}
        </div>
      ))}
    </div>
  );
}

export function StepCard({ step, index, expanded, onToggle, timerState, onTimerAction, t, scaleIngredient }) {
  const hasTimer = !!step.duration;
  const timerRunning = hasTimer && timerState?.running;
  const timerDone = hasTimer && timerState?.done;

  return (
    <div style={{
      background: expanded ? t.bgCard : t.bgAlt,
      border: `2px solid ${expanded ? t.borderAccent : timerRunning ? t.gold : t.border}`,
      borderRadius: "16px", padding: "18px 22px", cursor: "pointer",
      transition: "all 0.25s", boxShadow: expanded ? t.cardShadow : "none",
    }}>
      <div onClick={onToggle} style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div style={{
          minWidth: "34px", height: "34px", borderRadius: "50%",
          background: expanded ? t.accent : timerRunning ? t.gold : t.border,
          color: expanded || timerRunning ? "#fff" : t.textMuted,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 800, fontSize: index === 0 ? "16px" : "14px", transition: "all 0.25s", flexShrink: 0,
        }}>
          {index === 0 ? "📋" : index}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "16px", fontWeight: 700, color: t.text }}>
            {step.title}
          </div>
          {!expanded && hasTimer && (
            <div style={{ fontSize: "12px", color: timerRunning ? t.gold : timerDone ? t.successText : t.textMuted, marginTop: "2px" }}>
              {timerRunning ? `⏱ ${formatTime(timerState.timeLeft)} remaining` : timerDone ? "✓ Done" : `⏱ ${formatTime(step.duration)}`}
            </div>
          )}
        </div>
        <div style={{ fontSize: "18px", color: t.textMuted, transition: "transform 0.2s", transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}>›</div>
      </div>

      {expanded && (
        <div style={{ animation: "fadeIn 0.25s ease", marginTop: "14px" }}>
          <p style={{ margin: "0 0 10px", color: t.textBody, fontSize: "15px", lineHeight: "1.6" }}>{step.instruction}</p>
          {step.gather && <GatherSection gather={step.gather} t={t} scaleIngredient={scaleIngredient} />}
          {step.tip && (
            <div style={{ background: t.tipBg, border: `1px solid ${t.tipBorder}`, borderRadius: "10px", padding: "10px 14px", fontSize: "13px", color: t.tipText, display: "flex", gap: "8px", alignItems: "flex-start", marginTop: "12px" }}>
              <span style={{ fontSize: "16px" }}>💡</span>
              <span>{step.tip}</span>
            </div>
          )}
          {hasTimer && (
            <TimerButton stepId={step.id} duration={step.duration} timerState={timerState} onTimerAction={onTimerAction} t={t} />
          )}
        </div>
      )}
    </div>
  );
}

// ─── OVERVIEW DROPDOWN ────────────────────────────────────────────────────────

export function OverviewDropdown({ overview, t, onClose }) {
  return (
    <div style={{
      position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50,
      background: t.bgCard, border: `1px solid ${t.border}`,
      borderRadius: "14px", marginTop: "8px", padding: "16px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <div style={{ fontSize: "12px", fontWeight: 700, color: t.accent, textTransform: "uppercase", letterSpacing: "0.08em" }}>Recipe Overview</div>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: t.textMuted, fontSize: "18px", lineHeight: 1 }}>✕</button>
      </div>
      {overview.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: "10px" }}>
          <div style={{
            minWidth: "24px", height: "24px", borderRadius: "50%", background: t.bgAlt,
            border: `1px solid ${t.border}`, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: "11px", fontWeight: 700, color: t.textMuted, flexShrink: 0,
          }}>{i + 1}</div>
          <div>
            <span style={{ fontSize: "13px", fontWeight: 700, color: t.text }}>{item.step}: </span>
            <span style={{ fontSize: "13px", color: t.textBody }}>{item.summary}</span>
          </div>
        </div>
      ))}
    </div>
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
  } catch (e) {}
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
  } catch (e) {}
}

// ─── RECIPE VIEW ──────────────────────────────────────────────────────────────

export function RecipeView({ t, onBack, recipe }) {
  const r = recipe || recipeData;

  // Servings scaler
  const baseServings = r.baseServings || parseInt(r.stats.find(([i]) => i === "🍽")?.[1]) || 2;
  const [servings, setServings] = useState(baseServings);
  const scale = servings / baseServings;

  // Scale a quantity string like "1 cup", "2 tbsp", "½", "3", "1 package" etc.
  const scaleAmount = (str) => {
    if (scale === 1) return str;
    // Match leading number/fraction: e.g. "1½", "½", "2", "¼", "3–4"
    const fracMap = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 0.333, "⅔": 0.667, "⅛": 0.125 };
    let s = str;
    let num = 0;
    // Replace unicode fractions
    const fracRegex = /[¼½¾⅓⅔⅛]/;
    const match = s.match(/^(\d+)?\s*([¼½¾⅓⅔⅛])?(.*)$/);
    if (match) {
      const whole = match[1] ? parseInt(match[1]) : 0;
      const frac = match[2] ? fracMap[match[2]] : 0;
      const rest = match[3] || "";
      if (whole > 0 || frac > 0) {
        num = (whole + frac) * scale;
        // Format nicely
        let formatted;
        if (Number.isInteger(num)) formatted = String(num);
        else if (Math.abs(num - Math.round(num * 4) / 4) < 0.01) {
          const rounded = Math.round(num * 4) / 4;
          const w = Math.floor(rounded);
          const f = rounded - w;
          const fracOut = { 0.25: "¼", 0.5: "½", 0.75: "¾", 0.333: "⅓", 0.667: "⅔" }[Math.round(f * 12) / 12] || "";
          formatted = (w > 0 ? String(w) : "") + fracOut;
          if (!formatted) formatted = rounded.toFixed(1);
        } else {
          formatted = (Math.round(num * 4) / 4).toFixed(1).replace(/\.0$/, "");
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
  const intervalsRef = useRef({});
  const audioUnlockedRef = useRef(false);

  const unlockAudio = () => {
    if (audioUnlockedRef.current) return;
    unlockAudioCtx();
    audioUnlockedRef.current = true;
  };

  // Tick all running timers
  useEffect(() => {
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
  }, []);

  const handleTimerAction = (stepId) => {
    unlockAudio();
    setTimerStates(prev => {
      const ts = prev[stepId];
      const step = r.steps.find(s => s.id === stepId);
      if (ts.done) return { ...prev, [stepId]: { timeLeft: step.duration, running: false, done: false } };
      return { ...prev, [stepId]: { ...ts, running: !ts.running } };
    });
  };

  const [toast, setToast] = useState(null); // { title, stepNum }
  const toastTimerRef = useRef(null);

  const showToast = (stepId) => {
    const step = r.steps.find(s => s.id === stepId);
    const stepNum = r.steps.indexOf(step);
    setToast({ title: step.title, stepNum });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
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

  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Lora', Georgia, serif", paddingBottom: "60px" }}>

      {/* Toast notification */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
          zIndex: 999, animation: "toastIn 0.35s cubic-bezier(0.34,1.56,0.64,1)",
          pointerEvents: "none",
        }}>
          <div style={{
            background: t.successBg, border: `2px solid ${t.successBorder}`,
            borderRadius: "16px", padding: "14px 20px",
            display: "flex", alignItems: "center", gap: "12px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            minWidth: "260px", maxWidth: "90vw",
          }}>
            <div style={{ fontSize: "28px" }}>✅</div>
            <div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: t.successText, textTransform: "uppercase", letterSpacing: "0.08em" }}>Step {toast.stepNum} Complete</div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: t.successText, fontFamily: "'Playfair Display', Georgia, serif" }}>{toast.title}</div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ background: t.headerGrad, padding: "20px 24px 16px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack} style={{ position: "absolute", left: 16, top: 20, background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "8px", color: "#fff", fontSize: "20px", cursor: "pointer", padding: "6px 12px" }}>←</button>
        <div style={{ fontSize: "36px", marginBottom: "4px" }}>{r.emoji}</div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "22px", fontWeight: 900, color: "#fff", margin: "0 0 4px", lineHeight: 1.2 }}>{r.title.split(" with")[0]}</h1>
        <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "13px", fontWeight: 600 }}>{r.subtitle}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "12px", flexWrap: "wrap", alignItems: "center" }}>
          {r.stats.map(([icon, label]) => {
            if (icon === "🍽") {
              return (
                <div key="servings" style={{ background: "rgba(255,255,255,0.2)", borderRadius: "20px", padding: "4px 6px 4px 12px", fontSize: "12px", color: "#fff", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                  🍽 {servings} serving{servings !== 1 ? "s" : ""}
                  <button onClick={() => setServings(s => Math.max(1, s - 1))} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: "50%", width: 22, height: 22, color: "#fff", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>−</button>
                  <button onClick={() => setServings(s => Math.min(20, s + 1))} style={{ background: "rgba(255,255,255,0.25)", border: "none", borderRadius: "50%", width: 22, height: 22, color: "#fff", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>+</button>
                </div>
              );
            }
            return (
              <div key={label} style={{ background: "rgba(255,255,255,0.2)", borderRadius: "20px", padding: "4px 12px", fontSize: "12px", color: "#fff", fontWeight: 600 }}>{icon} {label}</div>
            );
          })}
        </div>
      </div>

      {/* Active timers bar */}
      <ActiveTimersBar timerStates={timerStates} steps={r.steps} onTimerAction={handleTimerAction} t={t} />

      {/* Controls row */}
      <div style={{ padding: "14px 16px 0", maxWidth: "600px", margin: "0 auto", position: "relative" }}>
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
          {/* Overview button */}
          <button onClick={() => setShowOverview(v => !v)} style={{
            flex: 1, padding: "10px 14px", borderRadius: "10px",
            border: `1px solid ${showOverview ? t.accent : t.border}`,
            background: showOverview ? t.accent : t.bgCard,
            color: showOverview ? "#fff" : t.textBody,
            fontFamily: "inherit", fontWeight: 600, fontSize: "13px", cursor: "pointer",
          }}>
            📋 Overview {showOverview ? "▲" : "▼"}
          </button>
          {/* Collapse/expand all */}
          <button onClick={toggleAll} style={{
            flex: 1, padding: "10px 14px", borderRadius: "10px",
            border: `1px solid ${t.border}`, background: t.bgCard,
            color: t.textBody, fontFamily: "inherit", fontWeight: 600, fontSize: "13px", cursor: "pointer",
          }}>
            {allExpanded ? "⊖ Collapse All" : "⊕ Expand All"}
          </button>
        </div>

        {/* Overview dropdown */}
        {showOverview && (
          <OverviewDropdown overview={r.overview} t={t} onClose={() => setShowOverview(false)} />
        )}
      </div>

      {/* Steps */}
      <div style={{ padding: "0 16px", maxWidth: "600px", margin: "0 auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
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

        {/* Done banner */}
        <div style={{ marginTop: "20px", background: t.successBg, border: `2px solid ${t.successBorder}`, borderRadius: "14px", padding: "16px 20px", textAlign: "center", color: t.successText, fontWeight: 700, fontSize: "16px" }}>
          🎉 Enjoy your meal!
        </div>
      </div>
    </div>
  );
}
