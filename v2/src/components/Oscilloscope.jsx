import { useEffect, useRef, useState } from "react";
import Knob from "./Knob";
import { K, P, setupCanvas } from "../store";
import { getT, useT } from "../i18n";

export default function Oscilloscope() {
  const o = useT().osc;
  const canvas = useRef(null);
  const meas = useRef(null);
  const [connected, setConnected] = useState(true);
  const conn = useRef(true);
  conn.current = connected;

  useEffect(() => {
    let c = setupCanvas(canvas.current);
    let t = 0;
    let frame = 0;
    const draw = () => {
      const { ctx, w, h } = c;
      ctx.clearRect(0, 0, w, h);
      const p = P.c1 || 0;
      const n = K.noise * (1 - p * 0.92);
      const amp = (0.12 + K.amp * 0.3) * h;
      const f = 0.01 + K.freq * 0.06;
      const ph = K.phase * Math.PI * 2;
      const line = (phase, alpha, dash) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const y = h / 2 + (conn.current ? Math.sin(x * f - t * 0.05 + phase) * amp + (Math.random() - 0.5) * amp * 1.6 * n : (Math.random() - 0.5) * 3);
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.setLineDash(dash);
        ctx.strokeStyle = `rgba(157,255,194,${alpha})`;
        ctx.shadowColor = "#4dff8f";
        ctx.shadowBlur = alpha > 0.5 ? 10 : 0;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.setLineDash([]);
      };
      if (conn.current) line(0, 0.22, [2, 5]);
      line(ph, 0.95, []);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,198,92,.7)";
      ctx.setLineDash([4, 5]);
      const c1 = w * 0.55;
      [c1, Math.min(w - 4, c1 + (Math.PI * 2) / f / 2)].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx, 20);
        ctx.lineTo(cx, h - 20);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      if (t % 6 === 0 && meas.current) {
        const tx = getT().osc;
        meas.current.innerHTML = conn.current
          ? `f ${(0.4 + K.freq * 2.4).toFixed(2)} kHz<br>Vpp ${(0.6 + K.amp * 3.4).toFixed(2)} V<br>φ ${Math.round(K.phase * 360)}°<br><span class="am">${tx.noise} ${Math.round(n * 100)}%</span>`
          : `<span class="am">${tx.none}</span><br>${tx.reconnect}`;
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
          <Knob id="noise" label={o.knobs[3]} sub="FILTER" />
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
      <svg className="cables" width="660" height="560" fill="none" strokeLinecap="round">
        <path className="cable" d={connected ? "M464 336 C 464 420, 330 410, 300 452" : "M464 352 C 470 400, 520 420, 560 470"} stroke="#c0392b" strokeWidth="7" />
        <path className="cable" d="M544 336 C 548 420, 440 420, 420 452" stroke="#1f6fd1" strokeWidth="7" />
      </svg>
      <div className="board">
        <span className="res" style={{ left: 50, top: 30 }} />
        <span className="res" style={{ left: 180, top: 58 }} />
        <span className={`led ${connected ? "r" : ""}`} style={{ position: "absolute", left: 300, top: 40 }} />
      </div>
    </div>
  );
}
