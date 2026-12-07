import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Knob from "./Knob";
import { K, P, setupCanvas } from "../store";
import { getT, useT } from "../i18n";

// Parts you can drop on the breadboard. Each one transforms the signal in order, left to right.
const PARTS = ["R", "C", "D", "OA", "T555"];
const SLOTS = 4;

function PartArt({ id }) {
  return (
    <svg viewBox="0 0 100 44" className="part-art" aria-hidden="true">
      <line x1="0" y1="22" x2="100" y2="22" stroke="#a9a9a9" strokeWidth="3" strokeLinecap="round" />
      {id === "R" && (
        <g>
          <rect x="28" y="14" width="44" height="16" rx="7" fill="#d8b98a" />
          <rect x="35" y="14" width="4" height="16" fill="#7a3e12" />
          <rect x="43" y="14" width="4" height="16" fill="#111" />
          <rect x="51" y="14" width="4" height="16" fill="#c0392b" />
          <rect x="62" y="14" width="3" height="16" fill="#c9a43a" />
        </g>
      )}
      {id === "C" && (
        <g>
          <rect x="30" y="9" width="40" height="26" rx="6" fill="#1f4fa8" />
          <rect x="58" y="9" width="7" height="26" fill="#cfd8ea" />
          <text x="61.5" y="26" fontSize="10" textAnchor="middle" fill="#1f4fa8" fontFamily="JetBrains Mono">−</text>
        </g>
      )}
      {id === "D" && (
        <g>
          <rect x="32" y="15" width="36" height="14" rx="3" fill="#1b1b1b" />
          <rect x="58" y="15" width="5" height="14" fill="#d0d0d0" />
        </g>
      )}
      {(id === "OA" || id === "T555") && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} fill="#bdbdbd">
              <rect x={32 + i * 10} y="3" width="4" height="6" />
              <rect x={32 + i * 10} y="35" width="4" height="6" />
            </g>
          ))}
          <rect x="26" y="8" width="48" height="28" rx="3" fill="#222" />
          <circle cx="31" cy="22" r="2.6" fill="#444" />
          <text x="53" y="26" fontSize="10" textAnchor="middle" fill="#eee" fontFamily="JetBrains Mono" fontWeight="700">
            {id === "OA" ? "741" : "555"}
          </text>
        </g>
      )}
    </svg>
  );
}

// Signal chain: each part rewrites the sample array.
function run(chain, v) {
  chain.forEach((id) => {
    if (id === "R") for (let i = 0; i < v.length; i += 1) v[i] *= 0.5;
    if (id === "D") for (let i = 0; i < v.length; i += 1) v[i] = Math.max(0, v[i] - 0.02);
    if (id === "OA") for (let i = 0; i < v.length; i += 1) v[i] = Math.max(-1.02, Math.min(1.02, v[i] * 2.3));
    if (id === "C") {
      let y = v[0];
      for (let i = 0; i < v.length; i += 1) {
        y += (v[i] - y) * 0.09;
        v[i] = y;
      }
    }
    if (id === "T555") {
      let s = v[0] >= 0 ? 1 : -1;
      for (let i = 0; i < v.length; i += 1) {
        if (v[i] > 0.08) s = 1;
        else if (v[i] < -0.08) s = -1;
        v[i] = s * 0.8;
      }
    }
  });
  return v;
}

function circuitName(chain, names) {
  const d = chain.indexOf("D");
  const c = chain.lastIndexOf("C");
  if (!chain.length) return names.direct;
  if (chain.includes("T555")) return names.square;
  if (d >= 0 && c > d) return names.rectFilter;
  if (d >= 0) return names.rect;
  if (c >= 0) return names.lowpass;
  if (chain.includes("OA")) return names.amp;
  return names.atten;
}

// Demo circuit that builds itself while you scroll, until you touch the board.
const demoFor = (p) => (p < 0.2 ? [] : p < 0.45 ? ["R"] : p < 0.7 ? ["R", "D"] : ["R", "D", "C"]);

export default function Oscilloscope() {
  const o = useT().osc;
  const canvas = useRef(null);
  const meas = useRef(null);
  const led = useRef(null);
  const slotEls = useRef([]);
  const [connected, setConnected] = useState(true);
  const [slots, setSlots] = useState(Array(SLOTS).fill(null));
  const [drag, setDrag] = useState(null);
  const conn = useRef(true);
  const chainRef = useRef([]);
  const touched = useRef(false);
  conn.current = connected;
  chainRef.current = slots.filter(Boolean);

  // Scope rendering.
  useEffect(() => {
    let c = setupCanvas(canvas.current);
    let t = 0;
    let frame = 0;
    let demoKey = "";
    const draw = () => {
      const { ctx, w, h } = c;
      // Demo circuit follows the scroll until the visitor places a part.
      if (!touched.current) {
        const demo = demoFor(P.c1 || 0);
        const key = demo.join(",");
        if (key !== demoKey) {
          demoKey = key;
          setSlots([...demo, ...Array(SLOTS - demo.length).fill(null)]);
        }
      }
      ctx.clearRect(0, 0, w, h);
      const step = 2;
      const warm = 160;
      const n = Math.ceil(w / step) + 1;
      const f = 0.01 + K.freq * 0.06;
      const ph = K.phase * Math.PI * 2;
      const a = 0.22 + K.amp * 0.6;
      const noise = K.noise * 0.55;
      const src = new Float32Array(n + warm);
      for (let i = 0; i < src.length; i += 1) {
        const x = (i - warm) * step;
        src[i] = conn.current ? Math.sin(x * f - t * 0.05 + ph) * a + (Math.random() - 0.5) * a * noise * 1.6 : (Math.random() - 0.5) * 0.015;
      }
      const out = run(chainRef.current, Float32Array.from(src));
      const half = (h / 2) * 0.86;
      const plot = (arr, style, width, dash, glow) => {
        ctx.beginPath();
        for (let i = warm; i < arr.length; i += 1) {
          const x = (i - warm) * step;
          const y = h / 2 - arr[i] * half;
          i === warm ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.setLineDash(dash);
        ctx.strokeStyle = style;
        ctx.lineWidth = width;
        ctx.shadowColor = "#4dff8f";
        ctx.shadowBlur = glow;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
      };
      const changed = chainRef.current.length > 0;
      if (changed && conn.current) plot(src, "rgba(255,198,92,.45)", 1.4, [3, 5], 0);
      plot(out, "rgba(157,255,194,.95)", 2.2, [], 10);
      // ground reference
      ctx.strokeStyle = "rgba(157,255,194,.25)";
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(10, h / 2);
      ctx.stroke();

      if (t % 6 === 0) {
        let mx = -9;
        let mn = 9;
        let sq = 0;
        for (let i = warm; i < out.length; i += 1) {
          mx = Math.max(mx, out[i]);
          mn = Math.min(mn, out[i]);
          sq += out[i] * out[i];
        }
        const rms = Math.sqrt(sq / n);
        if (led.current) {
          led.current.style.opacity = conn.current ? 0.25 + Math.min(1, rms * 1.6) * 0.75 : 0.15;
          led.current.style.boxShadow = `0 0 ${4 + rms * 22}px #ff4d3d`;
        }
        if (meas.current) {
          const tx = getT().osc;
          meas.current.innerHTML = conn.current
            ? `f ${(0.4 + K.freq * 2.4).toFixed(2)} kHz<br>Vpp ${((mx - mn) * 2.5).toFixed(2)} V<br>φ ${Math.round(K.phase * 360)}°<br><span class="am">${circuitName(chainRef.current, tx.circuits)}</span>`
            : `<span class="am">${tx.none}</span><br>${tx.reconnect}`;
        }
      }
      t += 1;
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  const place = (id, slot) => {
    touched.current = true;
    setSlots((s) => {
      const next = [...s];
      const i = slot ?? (next.indexOf(null) >= 0 ? next.indexOf(null) : SLOTS - 1);
      next[i] = id;
      return next;
    });
  };
  const remove = (i) => {
    touched.current = true;
    setSlots((s) => s.map((v, k) => (k === i ? null : v)));
  };
  const clear = () => {
    touched.current = true;
    setSlots(Array(SLOTS).fill(null));
  };

  const slotAt = (x, y) =>
    slotEls.current.findIndex((el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 16 && y <= r.bottom + 16;
    });

  // Drag a part from the tray; a click without moving drops it in the next free slot.
  const startDrag = (id) => (e) => {
    e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      moved = true;
      setDrag({ id, x: ev.clientX, y: ev.clientY, over: slotAt(ev.clientX, ev.clientY) });
    };
    const up = (ev) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDrag(null);
      if (!moved) return place(id);
      const i = slotAt(ev.clientX, ev.clientY);
      if (i >= 0) place(id, i);
      return undefined;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <div className="osc">
      <div className="case beige">
        <p className="lab plate">EJM-2016 · SIGNAL LAB</p>
        <div className="crt" style={{ position: "absolute", left: 24, top: 46, width: 380, height: 300 }}>
          <div className="gl grid">
            <canvas ref={canvas} />
            <p className="mono p2 ch">CH1 · 200 mV/div</p>
            <div className="meas" ref={meas} />
          </div>
        </div>
        <div className="osc-knobs">
          <Knob id="amp" label={o.knobs[0]} sub="VOLTS/DIV" />
          <Knob id="freq" label={o.knobs[1]} sub="TIME/DIV" />
          <Knob id="phase" label={o.knobs[2]} sub="φ 0–360°" />
          <Knob id="noise" label={o.knobs[3]} sub="NOISE" />
        </div>
        <button className="jack" style={{ left: 446, top: 300 }} onClick={() => setConnected((v) => !v)} aria-label={o.jack}>
          <span>CH1</span>
        </button>
        <span className="jack" style={{ left: 526, top: 300 }}>
          <span>CH2</span>
        </span>
        <span className="jack" style={{ left: 606, top: 300, opacity: 0.7 }}>
          <span>EXT</span>
        </span>
        <span className="screw" style={{ left: 12, bottom: 12 }} />
        <span className="screw" style={{ right: 12, bottom: 12 }} />
      </div>

      <div className="board">
        <span className="term" style={{ left: 8 }}>IN</span>
        <span className="term" style={{ right: 8 }}>OUT</span>
        <div className="trace" />
        {slots.map((id, i) => (
          <div
            key={i}
            ref={(el) => (slotEls.current[i] = el)}
            className={`slot ${id ? "full" : ""} ${drag && drag.over === i ? "over" : ""}`}
            style={{ left: 62 + i * 122 }}
          >
            {id ? (
              <button className="placed" onClick={() => remove(i)} title={`${o.parts[id][0]} · ✕`} aria-label={`${o.parts[id][0]} ✕`}>
                <PartArt id={id} />
                <span>{o.parts[id][0]}</span>
              </button>
            ) : (
              <span className="slot-hint">{o.drop}</span>
            )}
          </div>
        ))}
        <span className="led r board-led" ref={led} />
        <button className="board-clear" onClick={clear}>
          {o.clear}
        </button>
      </div>

      <div className="tray graph">
        <p className="lab l tray-lab">{o.tray}</p>
        {PARTS.map((id) => (
          <button key={id} className="part" onPointerDown={startDrag(id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && place(id)}>
            <PartArt id={id} />
            <b>{o.parts[id][0]}</b>
            <small>{o.parts[id][1]}</small>
          </button>
        ))}
      </div>

      <svg className="cables" width="660" height="700" fill="none" strokeLinecap="round">
        <path className="cable" d={connected ? "M464 336 C 464 420, 60 392, 54 478" : "M464 352 C 470 400, 520 410, 560 430"} stroke="#c0392b" strokeWidth="7" />
        <path className="cable" d="M544 336 C 544 420, 606 400, 606 478" stroke="#1f6fd1" strokeWidth="7" />
      </svg>

      {drag &&
        createPortal(
          <div className="ghost-part" style={{ left: drag.x, top: drag.y }}>
            <PartArt id={drag.id} />
          </div>,
          document.body
        )}
    </div>
  );
}
