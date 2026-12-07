import { useEffect, useRef } from "react";
import Knob from "./Knob";
import { setFlap } from "./Flap";
import { K, P, onChange, seg } from "../store";

const ROUTE = "M110 175 C 110 230, 160 245, 350 245 C 560 245, 590 260, 590 330 C 590 395, 560 405, 350 405 C 140 405, 110 420, 110 485 C 110 545, 160 560, 350 560 L 590 560";
const AT = [0, 0.27, 0.47, 0.7, 1];
const STATIONS = [
  { n: "1 · Ordenante", d: "Alguien da la orden de pagar.", pos: [12, 110], idle: "ORDN", done: "OK" },
  { n: "2 · Su banco", d: "Revisa fondos, reglas y listas de control.", pos: [252, 250], idle: "----", done: "OK" },
  { n: "3 · ISO 20022", d: "Se arma el mensaje estándar: pacs.008.", pos: [492, 268], idle: "----", done: "008" },
  { n: "4 · Compensación", d: "Los bancos se liquidan entre sí.", pos: [252, 410], idle: "----", done: "OK" },
  { n: "5 · Beneficiario", d: "Su banco acredita y confirma (pacs.002).", pos: [480, 592], idle: "----", done: "ACSC" },
];
const CAPSULE = ["ORDEN", "VALIDADO", "PACS.008", "EN COMPENSACIÓN", "ACSC ✓"];
const BIG = ["ORDN", "VALD", "PACS", "CLRG", "ACSC"];
const BIG_TONE = ["a", "a", "b", "a", "g"];
const BIG_CAP = ["Alguien da la orden de pagar.", "Su banco revisa fondos y reglas.", "Se arma el mensaje ISO 20022 (pacs.008).", "Los bancos compensan entre sí.", "Acreditado y confirmado (pacs.002)."];

export default function Payments() {
  const route = useRef(null);
  const rj = useRef(null);
  const cap = useRef(null);
  const big = useRef(null);
  const bigCap = useRef(null);
  const stations = useRef([]);
  const rjBox = useRef(null);
  const amount = useRef(null);

  useEffect(() => {
    const L = route.current.getTotalLength();
    let last = "";
    let frame = 0;
    const tick = () => {
      const rejected = K.valid < 0.3;
      const t = seg(P.c5 || 0, 0.05, 0.92);
      let stage = 0;
      AT.forEach((s, i) => {
        if (t >= s - 0.001) stage = i;
      });
      const off = rejected && t > 0.3;
      const pt = off ? rj.current.getPointAtLength(seg(t, 0.3, 0.42) * rj.current.getTotalLength()) : route.current.getPointAtLength(Math.min(t, rejected ? 0.3 : 1) * L);
      if (off) stage = 1;
      cap.current.style.left = `${pt.x}px`;
      cap.current.style.top = `${pt.y}px`;
      cap.current.textContent = off ? "RJCT ✕" : CAPSULE[stage];
      cap.current.classList.toggle("rj", off);
      rjBox.current.style.opacity = off ? 1 : 0.25;
      const key = `${stage}-${off}`;
      if (key !== last) {
        last = key;
        stations.current.forEach((el, i) => {
          const on = i <= stage && !(off && i >= 1);
          el.classList.toggle("on", i === stage && !off);
          el.querySelector(".led").className = `led ${off && i === 1 ? "r" : i < stage || (i === stage && stage === 4) ? "g" : i === stage ? "a" : ""}`;
          const flap = el.querySelector(".flap");
          flap.className = `flap ${on ? (i === 4 ? "g" : "b") : ""}`;
          setFlap(flap, on ? STATIONS[i].done : STATIONS[i].idle);
        });
        big.current.className = `flap big ${off ? "r" : BIG_TONE[stage]}`;
        setFlap(big.current, off ? "RJCT" : BIG[stage]);
        bigCap.current.textContent = off ? "Falló una validación: el pago se rechaza y no llega." : BIG_CAP[stage];
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    const offKnob = onChange((id) => {
      if (id === "amount") {
        amount.current.textContent = `USD ${(200 + K.amount * 9800).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        cap.current.style.fontSize = `${11 + K.amount * 5}px`;
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      offKnob();
    };
  }, []);

  return (
    <div className="pay">
      <div className="boardtop">
        <div>
          <p className="mono small">ASÍ VIAJA UN PAGO</p>
          <p className="bt">Pago EJM-0941</p>
        </div>
        <span className="flap big a" ref={big} />
        <p className="mono bigcap" ref={bigCap}>
          baja para enviarlo
        </p>
      </div>
      <svg width="700" height="720" className="routes" fill="none">
        <path ref={route} d={ROUTE} stroke="rgba(255,255,255,.18)" strokeWidth="26" strokeLinecap="round" />
        <path d={ROUTE} stroke="#ffd166" strokeWidth="4" strokeLinecap="round" strokeDasharray="4 10" className="march" />
        <path ref={rj} d="M350 245 C 350 300, 420 320, 470 330" stroke="rgba(255,107,90,.35)" strokeWidth="16" strokeLinecap="round" strokeDasharray="2 8" />
      </svg>
      {STATIONS.map((s, i) => (
        <div className="stn beige" key={s.n} ref={(el) => (stations.current[i] = el)} style={{ left: s.pos[0], top: s.pos[1] }}>
          <p className="lab">
            <span>{s.n}</span>
            <span className="led" />
          </p>
          <p className="d">{s.d}</p>
          <span className="flap" />
        </div>
      ))}
      <div className="stn rjbox" ref={rjBox}>
        <p className="lab">Rechazado</p>
        <p className="d">Falla una validación → RJCT</p>
      </div>
      <div className="capsule" ref={cap}>
        ORDEN
      </div>
      <div className="payctrl graph">
        <Knob id="valid" label="Validación" size={46} light />
        <Knob id="amount" label="Monto" size={46} light />
        <p className="mono amt" ref={amount}>
          USD 4,120.00
        </p>
      </div>
    </div>
  );
}
