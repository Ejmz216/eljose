import { useEffect, useRef, useState } from "react";
import { P } from "../store";
import { useT } from "../i18n";

const BASE = [[230, 40], [110, 60], [95, 110], [160, 140], [80, 180], [210, 200]];
const ROWS = [[10, 22, 70], [34, 48, 66], [10, 74, 82], [46, 100, 54], [10, 126, 74], [34, 152, 66]];

export default function HciLab() {
  const T = useT();
  const h = T.hci;
  const publications = T.publications;
  const [clar, setClar] = useState(40);
  const [load, setLoad] = useState(60);
  const [trust, setTrust] = useState(50);
  const [shown, setShown] = useState(1);
  const [pub, setPub] = useState(null);
  const pupils = useRef([]);

  // Eyes follow the cursor.
  useEffect(() => {
    const move = (e) =>
      pupils.current.forEach((p) => {
        if (!p) return;
        const r = p.parentElement.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const a = Math.atan2(e.clientY - cy, e.clientX - cx);
        const d = Math.min(9, Math.hypot(e.clientX - cx, e.clientY - cy) / 40);
        p.style.transform = `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`;
      });
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // Fixations appear as you scroll.
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      setShown(Math.max(1, Math.round((P.c3 || 0) * BASE.length)));
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  const c = clar / 100;
  const l = load / 100;
  const btn = { x: 150, y: 166 };
  const pts = BASE.map(([x, y], i) => [x + (btn.x - x) * c * 0.75, y + (btn.y - y) * c * 0.75, 6 + l * 14 * (i % 3 ? 1 : 1.4)]).slice(0, shown);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

  return (
    <div className="hci">
      <div className="eyes beige">
        {[32, 96].map((left, i) => (
          <div className="eye" key={left} style={{ left }}>
            <div className="pupil" ref={(el) => (pupils.current[i] = el)} />
          </div>
        ))}
        <span className="led r" style={{ position: "absolute", left: 170, top: 30 }} />
        <span className="lab" style={{ position: "absolute", left: 186, top: 29 }}>
          REC
        </span>
      </div>
      <div className="mac beige">
        <div className="crt" style={{ position: "absolute", left: 30, top: 28, width: 320, height: 260 }}>
          <div className="gl">
            <svg viewBox="0 0 294 234" className="gaze">
              <rect x="40" y="18" width="110" height="198" rx="14" fill="none" stroke="#9dffc2" strokeWidth="2" />
              {ROWS.map(([x, y, w], i) => (
                <rect key={i} x={40 + x} y={18 + y} width={w} height="18" rx="8" fill={i === 5 ? "rgba(255,198,92,.25)" : "none"} stroke={i === 5 ? "#ffc65c" : "#5fd48d"} strokeWidth="1.3" />
              ))}
              <circle cx={btn.x - 30} cy={btn.y} r={18 + l * 26} fill="#ff6a3d" opacity={0.12 + l * 0.25} />
              <path d={path} fill="none" stroke="#ffc65c" strokeWidth="1.4" strokeDasharray="3 4" />
              {pts.map(([x, y, r], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r={r} fill="none" stroke="#ffc65c" strokeWidth="1.6" />
                  <text x={x + r + 3} y={y + 4} fill="#ffc65c" fontSize="9" fontFamily="JetBrains Mono">
                    {i + 1}
                  </text>
                </g>
              ))}
              <g fontFamily="JetBrains Mono" fontSize="9.5" fill="#5fd48d">
                <text x="168" y="196">{h.stats[0]} {shown}</text>
                <text x="168" y="210" fill="#ffc65c">
                  {h.stats[1]} {Math.max(0, Math.round((1 - c) * 4))}
                </text>
                <text x="168" y="224">{h.stats[2]} {Math.round(40 + (trust / 100) * 55)}%</text>
              </g>
            </svg>
          </div>
        </div>
        <div className="slotbar" />
        <p className="lab plate2">EJM-2022 · HCI LAB</p>
        <p className="lab rec">
          <span className="led g" /> {h.rec}
        </p>
        <div className="grille light" />
      </div>
      <div className="vars beige">
        <p className="lab">{h.vars}</p>
        <label className="slider lab">
          {h.sliders[0]} <input type="range" min="0" max="100" value={clar} onChange={(e) => setClar(+e.target.value)} />
        </label>
        <label className="slider lab">
          {h.sliders[1]} <input type="range" min="0" max="100" value={load} onChange={(e) => setLoad(+e.target.value)} />
        </label>
        <label className="slider lab">
          {h.sliders[2]} <input type="range" min="0" max="100" value={trust} onChange={(e) => setTrust(+e.target.value)} />
        </label>
      </div>
      <button className="floppy" style={{ left: 440, top: 340, background: "#1d2a3a", transform: "rotate(-8deg)" }} onClick={() => setPub(0)}>
        <p>
          JIHCI 2023
          <br />
          <span>{h.floppy[0]}</span>
        </p>
      </button>
      <button className="floppy" style={{ left: 546, top: 370, background: "#3a1d1d", transform: "rotate(6deg)" }} onClick={() => setPub(1)}>
        <p>
          CEUR 2022
          <br />
          <span>{h.floppy[1]}</span>
        </p>
      </button>
      <div className="note" style={{ position: "absolute", left: 250, top: 470, width: 220, transform: "rotate(-4deg)" }}>
        {h.note}
      </div>

      {pub !== null && (
        <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setPub(null)}>
          <div className="card">
            <p className="lab">{publications[pub].kicker}</p>
            <h3>{publications[pub].title}</h3>
            <p>{publications[pub].body}</p>
            <button className="key" onClick={() => setPub(null)}>
              {h.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
