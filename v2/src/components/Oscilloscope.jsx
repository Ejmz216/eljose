import { useEffect, useRef, useState } from "react";
import Knob from "./Knob";
import { K, P, emit, onChange, setupCanvas } from "../store";
import { getT, useT } from "../i18n";

const SLOTS = 4;

// Ready-made signals. Each one sets the breadboard, the display mode and the knobs.
const PRESETS = [
  { id: "sine", parts: [], mode: "chain", k: { amp: 0.55, freq: 0.3, phase: 0, noise: 0.12 }, icon: "M2 11 C 7 0, 12 0, 16 11 S 25 22, 30 11 S 39 0, 42 11" },
  { id: "dc", parts: ["R", "D", "C"], mode: "chain", k: { amp: 0.75, freq: 0.55, phase: 0, noise: 0.08 }, icon: "M2 16 C 6 4, 9 6, 12 9 S 16 7, 20 7 S 26 8, 30 7 S 38 8, 42 7" },
  { id: "bits", parts: ["T555", "R"], mode: "bits", k: { amp: 0.6, freq: 0.35, phase: 0, noise: 0.06 }, icon: "M2 16 H8 V5 H14 V16 H20 V5 H32 V16 H36 V5 H42" },
  { id: "circle", parts: ["R", "C"], mode: "xy", ratio: [1, 1], k: { amp: 0.7, freq: 0.1, phase: 0.25, noise: 0.02 }, icon: "M22 2 A 9 9 0 1 1 21.9 2 Z" },
  { id: "flower", parts: ["R", "C", "R", "C"], mode: "xy", ratio: [3, 2], k: { amp: 0.75, freq: 0.25, phase: 0.1, noise: 0.02 }, icon: "M8 11 C 8 1, 22 1, 22 11 C 22 21, 36 21, 36 11 C 36 1, 22 1, 22 11 C 22 21, 8 21, 8 11" },
  { id: "chord", parts: ["R", "R", "R", "OA"], mode: "chord", k: { amp: 0.55, freq: 0.25, phase: 0, noise: 0.03 }, icon: "M2 11 C 5 2, 7 20, 10 8 S 15 18, 18 11 S 23 1, 26 13 S 31 19, 34 9 S 39 4, 42 11" },
  { id: "heart", parts: ["OA", "C"], mode: "ecg", k: { amp: 0.6, freq: 0.35, phase: 0, noise: 0.06 }, icon: "M2 13 H12 L14 10 L16 13 H18 L20 2 L23 19 L25 13 H30 C 32 9, 35 9, 37 13 H42" },
];
const BITS = [..."EJM"].flatMap((c) => [...c.charCodeAt(0).toString(2).padStart(8, "0")].map(Number));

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


const smooth = (v, k) => {
  let y = v[0];
  for (let i = 0; i < v.length; i += 1) {
    y += (v[i] - y) * k;
    v[i] = y;
  }
  return v;
};

const ecg = (u) => {
  const g = (c, w, a) => a * Math.exp(-(((u - c) / w) ** 2));
  return g(0.2, 0.035, 0.12) + g(0.36, 0.012, -0.12) + g(0.4, 0.012, 1) + g(0.44, 0.015, -0.28) + g(0.66, 0.06, 0.3);
};

let audio = null;
function playChord(base) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const now = audio.currentTime;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    gain.connect(audio.destination);
    [1, 1.25, 1.5].forEach((r, i) => {
      const o = audio.createOscillator();
      o.type = "triangle";
      o.frequency.value = base * r;
      o.connect(gain);
      o.start(now + i * 0.06);
      o.stop(now + 1.9);
    });
  } catch {
    /* audio not available */
  }
}

export default function Oscilloscope() {
  const o = useT().osc;
  const canvas = useRef(null);
  const meas = useRef(null);
  const led = useRef(null);
  const [connected, setConnected] = useState(true);
  const [preset, setPreset] = useState(0);
  const conn = useRef(true);
  const cur = useRef(PRESETS[0]);
  const touched = useRef(false);
  conn.current = connected;
  cur.current = PRESETS[preset];
  const slots = [...PRESETS[preset].parts, ...Array(SLOTS - PRESETS[preset].parts.length).fill(null)];

  const apply = (i, fromUser) => {
    if (fromUser) touched.current = true;
    const pr = PRESETS[i];
    Object.entries(pr.k).forEach(([key, v]) => {
      K[key] = v;
      emit(key, "preset");
    });
    setPreset(i);
    if (fromUser && pr.id === "chord") playChord(220 + K.freq * 220);
  };

  // Turning a knob means the visitor is in control: stop the scroll demo.
  useEffect(() => onChange((k, src) => ["amp", "freq", "phase", "noise"].includes(k) && src === "user" && (touched.current = true)), []);

  // Scope rendering.
  useEffect(() => {
    let c = setupCanvas(canvas.current);
    let t = 0;
    let frame = 0;
    let demo = -1;
    let rot = 0;
    const draw = () => {
      const { ctx, w, h } = c;
      // Until the visitor touches something, scrolling walks through the presets.
      if (!touched.current) {
        const i = Math.min(PRESETS.length - 1, Math.floor((P.c1 || 0) * PRESETS.length * 1.05));
        if (i !== demo) {
          demo = i;
          apply(i, false);
        }
      }
      const pr = cur.current;
      ctx.clearRect(0, 0, w, h);
      const on = conn.current;
      const a = 0.15 + K.amp * 0.75;
      const nz = K.noise * 0.55;
      const ph = K.phase * Math.PI * 2;
      const half = (h / 2) * 0.86;
      const jitter = () => (Math.random() - 0.5) * a * nz * 1.6;
      const stroke = (style, width, glow, dash = []) => {
        ctx.setLineDash(dash);
        ctx.strokeStyle = style;
        ctx.lineWidth = width;
        ctx.shadowColor = "#4dff8f";
        ctx.shadowBlur = glow;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
      };
      let level = 0;
      let info = "";
      const tx = getT().osc;

      if (!on) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) ctx.lineTo(x, h / 2 + (Math.random() - 0.5) * 3);
        stroke("rgba(157,255,194,.8)", 2, 6);
      } else if (pr.mode === "xy") {
        // Lissajous figure: X and Y driven by two sines.
        rot += 0.002 + K.freq * 0.02;
        const [fa, fb] = pr.ratio;
        const R = Math.min(w, h) * 0.42 * (a / 0.9);
        const cx = w / 2;
        const cy = h / 2;
        const pts = [];
        const steps = 900;
        for (let i = 0; i <= steps; i += 1) {
          const s = (i / steps) * Math.PI * 2;
          pts.push([cx + Math.sin(fa * s + ph + (fa === fb ? Math.PI / 2 - Math.PI / 2 : rot)) * R + jitter() * 40, cy - Math.sin(fb * s) * R + jitter() * 40]);
        }
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        stroke("rgba(157,255,194,.9)", 2, 12);
        const beam = pts[(t * 4) % pts.length];
        ctx.fillStyle = "#eafff1";
        ctx.shadowColor = "#4dff8f";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(beam[0], beam[1], 3.5, 0, 7);
        ctx.fill();
        ctx.shadowBlur = 0;
        level = a;
        info = `XY · ${fa}:${fb}<br>φ ${Math.round(K.phase * 360)}°`;
      } else {
        const step = 2;
        const warm = 160;
        const n = Math.ceil(w / step) + 1;
        const src = new Float32Array(n + warm);
        const f = 0.01 + K.freq * 0.06;
        for (let i = 0; i < src.length; i += 1) {
          const x = (i - warm) * step;
          let v;
          if (pr.mode === "chord") {
            const fw = 0.012 + K.freq * 0.03;
            v = ((Math.sin(x * fw - t * 0.03 + ph) + Math.sin(x * fw * 1.25 - t * 0.0375) + Math.sin(x * fw * 1.5 - t * 0.045)) / 2.2) * a;
          } else if (pr.mode === "ecg") {
            const period = 150 - K.freq * 90;
            v = (ecg((((x + t * 2.2) / period) % 1 + 1) % 1) * 1.6 - 0.35) * a;
          } else if (pr.mode === "bits") {
            const bw = 46 - K.freq * 26;
            const pos = (x + t * 1.2) / bw;
            const bit = BITS[((Math.floor(pos) % BITS.length) + BITS.length) % BITS.length];
            v = (bit ? 0.8 : -0.8) * a;
          } else {
            v = Math.sin(x * f - t * 0.05 + ph) * a;
          }
          src[i] = v + jitter();
        }
        const out = pr.mode === "chain" ? run(pr.parts, Float32Array.from(src)) : pr.mode === "bits" ? smooth(Float32Array.from(src), 0.35) : src;
        if (pr.mode === "chain" && pr.parts.length) {
          ctx.beginPath();
          for (let i = warm; i < src.length; i += 1) ctx.lineTo((i - warm) * step, h / 2 - src[i] * half);
          stroke("rgba(255,198,92,.45)", 1.4, 0, [3, 5]);
        }
        ctx.beginPath();
        for (let i = warm; i < out.length; i += 1) ctx.lineTo((i - warm) * step, h / 2 - out[i] * half);
        stroke("rgba(157,255,194,.95)", 2.2, 10);
        let sq = 0;
        let mx = -9;
        let mn = 9;
        for (let i = warm; i < out.length; i += 1) {
          sq += out[i] * out[i];
          mx = Math.max(mx, out[i]);
          mn = Math.min(mn, out[i]);
        }
        level = Math.sqrt(sq / n);
        if (pr.mode === "bits") {
          // Bit labels above the stream.
          const bw = 46 - K.freq * 26;
          ctx.font = "600 10px JetBrains Mono, monospace";
          ctx.fillStyle = "rgba(255,198,92,.85)";
          const first = Math.floor((0 + t * 1.2) / bw);
          for (let k = first; k * bw - t * 1.2 < w; k += 1) {
            const x0 = k * bw - t * 1.2 + bw / 2 - 3;
            ctx.fillText(BITS[((k % BITS.length) + BITS.length) % BITS.length], x0, 44);
          }
          info = `ASCII "EJM" · ${Math.round(300 + K.freq * 900)} bps`;
        } else if (pr.mode === "chord") info = `A · C# · E<br>${Math.round(220 + K.freq * 220)} Hz`;
        else if (pr.mode === "ecg") info = `♥ ${Math.round(55 + K.freq * 95)} bpm`;
        else info = `f ${(0.4 + K.freq * 2.4).toFixed(2)} kHz<br>Vpp ${((mx - mn) * 2.5).toFixed(2)} V<br>${circuitName(pr.parts, tx.circuits)}`;
      }

      if (t % 5 === 0) {
        if (led.current) {
          led.current.style.opacity = on ? 0.25 + Math.min(1, level * 1.6) * 0.75 : 0.15;
          led.current.style.boxShadow = `0 0 ${4 + level * 22}px #ff4d3d`;
        }
        if (meas.current) {
          meas.current.innerHTML = on ? `<span class="am">${tx.presets[pr.id][0]}</span><br>${info}` : `<span class="am">${tx.none}</span><br>${tx.reconnect}`;
        }
      }
      t += 1;
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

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
          <div key={`${preset}-${i}`} className={`slot ${id ? "full" : ""}`} style={{ left: 62 + i * 122 }}>
            {id ? (
              <div className="placed" style={{ animationDelay: `${i * 0.08}s` }}>
                <PartArt id={id} />
                <span>{o.parts[id]}</span>
              </div>
            ) : (
              <span className="slot-hint">—</span>
            )}
          </div>
        ))}
        <span className="led r board-led" ref={led} />
      </div>

      <div className="tray graph">
        <p className="lab l tray-lab">{o.tray}</p>
        {PRESETS.map((pr, i) => (
          <button key={pr.id} className={`preset ${i === preset ? "on" : ""}`} onClick={() => apply(i, true)} aria-pressed={i === preset}>
            <svg viewBox="0 0 44 22" aria-hidden="true">
              <path d={pr.icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <b>{o.presets[pr.id][0]}</b>
            <small>{o.presets[pr.id][1]}</small>
          </button>
        ))}
      </div>

      <svg className="cables" width="660" height="700" fill="none" strokeLinecap="round">
        <path className="cable" d={connected ? "M464 336 C 464 420, 60 392, 54 478" : "M464 352 C 470 400, 520 410, 560 430"} stroke="#c0392b" strokeWidth="7" />
        <path className="cable" d="M544 336 C 544 420, 606 400, 606 478" stroke="#1f6fd1" strokeWidth="7" />
      </svg>
    </div>
  );
}
