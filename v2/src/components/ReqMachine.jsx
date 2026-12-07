import { useEffect, useRef, useState } from "react";
import { P, seg } from "../store";
import { requirements } from "../content";

const STEPS = ["entender el proceso", "preguntar al negocio", "validar los datos (SQL)", "escribir criterios", "automatizar (Python)"];

export default function ReqMachine() {
  const [idx, setIdx] = useState(0);
  const [torn, setTorn] = useState([]);
  const [falling, setFalling] = useState(false);
  const [pull, setPull] = useState(false);
  const paper = useRef(null);
  const steps = useRef(null);
  const bar = useRef(null);
  const clock = useRef(null);
  const wrap = useRef(null);
  const ticket = useRef(null);
  const req = requirements[idx % requirements.length];

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const p = P.c4 || 0;
      const a = seg(p, 0, 0.22);
      paper.current.style.transform = `translateY(${a * 70}px) rotate(${-4 + a * 4}deg)`;
      paper.current.style.opacity = a >= 1 ? 0 : 1;
      const sp = seg(p, 0.22, 0.6);
      [...steps.current.children].forEach((d, i) => {
        const done = sp > (i + 1) / 5;
        const now = !done && sp > i / 5;
        d.className = done ? "ok" : now ? "now" : "";
        d.firstChild.textContent = done ? "✓" : now ? "▸" : "○";
      });
      bar.current.style.width = `${sp * 100}%`;
      const c = seg(p, 0.35, 0.65);
      const s = Math.round(14400 - 12600 * c);
      clock.current.textContent = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v) => String(v).padStart(2, "0")).join(":");
      const tp = seg(p, 0.6, 0.9);
      if (!falling) wrap.current.style.height = `${tp * (ticket.current.offsetHeight + 20)}px`;
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [falling]);

  const tear = () => {
    if (falling) return;
    setFalling(true);
    setTorn((t) => [...t, req.id]);
    setTimeout(() => {
      setIdx((i) => i + 1);
      wrap.current.style.height = "0px";
      setFalling(false);
    }, 850);
  };

  return (
    <div className="req">
      <div className="paper note" ref={paper}>
        "necesitamos ver la calidad de cada agente, rápido y sin Excel"
      </div>
      <div className="mach beige">
        <p className="lab plate">EJM-2023 · TRADUCTOR DE REQUERIMIENTOS</p>
        <div className="inslot graph" />
        <p className="lab" style={{ position: "absolute", left: 26, top: 50 }}>
          ▼ entra
        </p>
        <div className="crt" style={{ position: "absolute", left: 26, top: 86, width: 340, height: 220 }}>
          <div className="gl grid">
            <p className="mono p2 ch">PROCESANDO · {req.id}</p>
            <div className="steps mono" ref={steps}>
              {STEPS.map((s, i) => (
                <div key={s}>
                  <span>○</span> {i + 1} · {s}
                </div>
              ))}
            </div>
            <div className="reqbar">
              <div ref={bar} />
            </div>
          </div>
        </div>
        <button
          className={`lever ${pull ? "pull" : ""}`}
          onClick={() => {
            setPull(true);
            setTimeout(() => setPull(false), 400);
            tear();
          }}
          aria-label="Traducir otro pedido"
        >
          <div className="hub" />
          <div className="arm">
            <div className="ball" />
          </div>
          <p className="lab">TRADUCIR</p>
        </button>
        <div className="lcd reqlcd">
          <b ref={clock}>04:00:00</b>
          <span>
            <em>TIEMPO DEL REPORTE</em>manual → automatizado
          </span>
          <span style={{ marginLeft: "auto" }}>
            <em>{torn.length}</em>TICKETS
          </span>
        </div>
        <div className="outslot graph" />
        <span className="screw" style={{ left: 12, bottom: 12 }} />
        <span className="screw" style={{ right: 12, bottom: 12 }} />
      </div>
      <div className="ticketwrap" ref={wrap}>
        <div className={`ticket ${falling ? "falling" : ""}`} ref={ticket}>
          <b>{req.id} · HISTORIA DE USUARIO</b>
          <br />
          Como <b>{req.who}</b>, quiero
          <br />
          {req.want},<br />
          para {req.so}.<br />
          <span className="dim">— criterios de aceptación —</span>
          {req.criteria.map((c) => (
            <div key={c}>✓ {c}</div>
          ))}
          <button className="tear" onClick={tear}>
            ✂ arranca aquí
          </button>
        </div>
      </div>
      <div className="pile">
        {torn.map((id, i) => (
          <div key={i} style={{ left: (i % 3) * 8, top: -i * 4, transform: `rotate(${i % 2 ? 7 : -6}deg)` }}>
            {id}
            <br />✓ aprobado
          </div>
        ))}
      </div>
    </div>
  );
}
