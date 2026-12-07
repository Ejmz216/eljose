import { useEffect, useRef } from "react";
import Knob from "./Knob";
import { setFlap } from "./Flap";
import { K, P, onChange, seg } from "../store";
import { getT, lang, useT } from "../i18n";

const ROUTE = "M110 175 C 110 230, 160 245, 350 245 C 560 245, 590 260, 590 330 C 590 395, 560 405, 350 405 C 140 405, 110 420, 110 485 C 110 545, 160 560, 350 560 L 590 560";
const AT = [0, 0.27, 0.47, 0.7, 1];
const STATIONS = [
  { pos: [12, 110], idle: "ORDN", done: "OK" },
  { pos: [252, 250], idle: "----", done: "OK" },
  { pos: [492, 268], idle: "----", done: "008" },
  { pos: [252, 410], idle: "----", done: "OK" },
  { pos: [480, 592], idle: "----", done: "ACSC" },
];
const BIG = ["ORDN", "VALD", "PACS", "CLRG", "ACSC"];
const BIG_TONE = ["a", "a", "b", "a", "g"];

export default function Payments() {
  const p = useT().pay;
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
      const tx = getT().pay;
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
      cap.current.textContent = off ? "RJCT ✕" : tx.capsule[stage];
      cap.current.classList.toggle("rj", off);
      rjBox.current.style.opacity = off ? 1 : 0.25;
      const key = `${stage}-${off}-${lang.cur}`;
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
        bigCap.current.textContent = off ? tx.rejected[2] : tx.caption[stage];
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
          <p className="mono small">{p.small}</p>
          <p className="bt">{p.title}</p>
        </div>
        <span className="flap big a" ref={big} />
        <p className="mono bigcap" ref={bigCap}>
          {p.start}
        </p>
      </div>
      <svg width="700" height="720" className="routes" fill="none">
        <path ref={route} d={ROUTE} stroke="rgba(255,255,255,.18)" strokeWidth="26" strokeLinecap="round" />
        <path d={ROUTE} stroke="#ffd166" strokeWidth="4" strokeLinecap="round" strokeDasharray="4 10" className="march" />
        <path ref={rj} d="M350 245 C 350 300, 420 320, 470 330" stroke="rgba(255,107,90,.35)" strokeWidth="16" strokeLinecap="round" strokeDasharray="2 8" />
      </svg>
      {STATIONS.map((s, i) => (
        <div className="stn beige" key={i} ref={(el) => (stations.current[i] = el)} style={{ left: s.pos[0], top: s.pos[1] }}>
          <p className="lab">
            <span>{p.stations[i][0]}</span>
            <span className="led" />
          </p>
          <p className="d">{p.stations[i][1]}</p>
          <span className="flap" />
        </div>
      ))}
      <div className="stn rjbox" ref={rjBox}>
        <p className="lab">{p.rejected[0]}</p>
        <p className="d">{p.rejected[1]}</p>
      </div>
      <div className="capsule" ref={cap}>
        ORDEN
      </div>
      <div className="payctrl graph">
        <Knob id="valid" label={p.knobs[0]} size={46} light />
        <Knob id="amount" label={p.knobs[1]} size={46} light />
        <p className="mono amt" ref={amount}>
          USD 4,120.00
        </p>
      </div>
    </div>
  );
}
