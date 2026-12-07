import { useEffect, useRef } from "react";
import { K, clamp, emit, onChange } from "../store";

// Rotary knob: drag (or arrow keys) to change a 0..1 value in the shared store.
export default function Knob({ id, label, sub, size = 64, light = false }) {
  const cap = useRef(null);
  useEffect(() => {
    const el = cap.current;
    const paint = () => el.style.setProperty("--r", `${-135 + K[id] * 270}deg`);
    paint();
    let start = null;
    const down = (e) => {
      el.setPointerCapture(e.pointerId);
      start = { x: e.clientX, y: e.clientY, v: K[id] };
    };
    const move = (e) => {
      if (!start) return;
      K[id] = clamp(start.v + (start.y - e.clientY + (e.clientX - start.x)) / 160);
      emit(id, "user");
    };
    const up = () => (start = null);
    const key = (e) => {
      const d = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
      if (!d) return;
      e.preventDefault();
      K[id] = clamp(K[id] + d);
      emit(id, "user");
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", key);
    const off = onChange((k) => k === id && paint());
    return () => {
      off();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", key);
    };
  }, [id]);
  return (
    <div className="knob" style={{ "--s": `${size}px` }}>
      <div className="cap" ref={cap} role="slider" tabIndex={0} aria-label={label || id} aria-valuemin={0} aria-valuemax={100} />
      {label && <span className={`lab ${light ? "l" : ""}`}>{label}</span>}
      {sub && <small>{sub}</small>}
    </div>
  );
}
