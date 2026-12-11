import { useEffect, useRef, useState } from "react";
import { setFlap } from "./Flap";
import { P } from "../store";
import { getT, lang, useT } from "../i18n";

// Two phones: a transfer leaves the first one, the ISO 20022 message crosses the banks,
// and the second phone gets the notification. A switch simulates a rejection.
const ROUTE = "M196 262 C 262 262, 286 176, 350 176 L 350 446 C 414 446, 440 300, 504 300";
const AT = [0, 0.2, 0.4, 0.6, 0.8, 1];
const CODES = ["ORDN", "ACTC", "PACS", "CLRG", "ACSC", "ACSC"];
const TONES = ["a", "a", "b", "a", "g", "g"];
const AMOUNTS = [50, 250, 1000];
const DUR = 3400;

export default function Payments() {
  const p = useT().pay;
  const route = useRef(null);
  const cap = useRef(null);
  const big = useRef(null);
  const bigCap = useRef(null);
  const [amount, setAmount] = useState(250);
  const [fail, setFail] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | sending | sent | rejected
  const [stage, setStage] = useState(0);
  const run = useRef(null);
  const touched = useRef(false);
  const failRef = useRef(false);
  failRef.current = fail;

  const send = (auto = false) => {
    if (!auto) touched.current = true;
    if (run.current) return;
    run.current = { start: performance.now(), fail: failRef.current };
    setPhase("sending");
  };
  const reset = () => {
    touched.current = true;
    run.current = null;
    setPhase("idle");
    setStage(0);
  };

  useEffect(() => {
    const L = route.current.getTotalLength();
    let frame = 0;
    let last = "";
    const tick = () => {
      const tx = getT().pay;
      if (!touched.current && !run.current && (P.c5 || 0) > 0.25) send(true);
      let t = 0;
      let st = 0;
      let rejected = false;
      if (run.current) {
        const el = performance.now() - run.current.start;
        if (run.current.fail) {
          // goes to the first bank, gets rejected, comes back
          const out = Math.min(1, el / (DUR * 0.25)) * AT[1];
          const back = Math.max(0, (el - DUR * 0.25 - 500) / (DUR * 0.25));
          t = back > 0 ? AT[1] * (1 - Math.min(1, back)) : out;
          rejected = el > DUR * 0.25;
          st = 1;
          if (back >= 1 && !run.current.end) {
            run.current.end = true;
            setPhase("rejected");
          }
        } else {
          t = Math.min(1, el / DUR);
          AT.forEach((a, i) => {
            if (t >= a - 0.001) st = i;
          });
          if (t >= 1 && !run.current.end) {
            run.current.end = true;
            setPhase("sent");
          }
        }
      }
      const pt = route.current.getPointAtLength(t * L);
      cap.current.style.left = `${pt.x}px`;
      cap.current.style.top = `${pt.y}px`;
      cap.current.style.opacity = run.current && !(run.current.end && !run.current.fail) ? 1 : 0;
      cap.current.classList.toggle("rj", rejected);
      const key = `${st}-${rejected}-${run.current ? 1 : 0}-${lang.cur}`;
      if (key !== last) {
        last = key;
        setStage(run.current ? st : 0);
        big.current.className = `flap big ${rejected ? "r" : TONES[st]}`;
        setFlap(big.current, rejected ? "RJCT" : CODES[st]);
        bigCap.current.textContent = rejected ? tx.rejectCaption : tx.caption[Math.min(4, st)];
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  const money = `USD ${amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  const arrived = phase === "sent";

  return (
    <div className="pay2">
      <div className="boardtop">
        <div>
          <p className="mono small">{p.small}</p>
          <p className="bt">{p.title}</p>
        </div>
        <span className="flap big a" ref={big} />
        <p className="mono bigcap" ref={bigCap} />
      </div>

      <svg width="700" height="640" className="routes" fill="none">
        <path ref={route} d={ROUTE} stroke="rgba(255,255,255,.14)" strokeWidth="22" strokeLinecap="round" />
        <path d={ROUTE} stroke="rgba(255,255,255,.55)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 9" className="march" />
      </svg>

      {/* sender phone */}
      <div className="phone pa">
        <div className="notch" />
        <div className="app-head">
          <p className="mono">{p.app}</p>
          <b>{p.transfer}</b>
        </div>
        <div className="app-body">
          <p className="plbl">{p.to}</p>
          <div className="contact-row">
            <span className="av2">AR</span>
            <div>
              <b>{p.toName}</b>
              <small>•• 17</small>
            </div>
          </div>
          <p className="plbl">{p.amount}</p>
          <p className="amt-big">{money}</p>
          <div className="amt-chips">
            {AMOUNTS.map((a) => (
              <button key={a} className={a === amount ? "on" : ""} disabled={phase !== "idle"} onClick={() => setAmount(a)}>
                {a.toLocaleString("en-US")}
              </button>
            ))}
          </div>
          {phase === "idle" && (
            <button className="send-btn" onClick={() => send()}>
              {p.send} →
            </button>
          )}
          {phase === "sending" && (
            <div className="send-btn busy">
              <i className="spin" /> {p.sending}
            </div>
          )}
          {(phase === "sent" || phase === "rejected") && (
            <div className={`result ${phase}`}>
              <b>{phase === "sent" ? p.sent : p.rejected}</b>
              {phase === "rejected" && <small>{p.reason} · RJCT</small>}
              <button onClick={reset}>{p.again} ↺</button>
            </div>
          )}
        </div>
      </div>

      {/* banks in between */}
      {p.stations.map(([name, desc], i) => (
        <div key={name} className={`stn2 ${stage === i + 1 ? "on" : ""} ${stage > i + 1 || arrived ? "past" : ""} ${phase === "rejected" && i === 0 ? "bad" : ""}`} style={{ top: 146 + i * 90 }}>
          <span className="num mono">{i + 1}</span>
          <div>
            <b>{name}</b>
            <small>{desc}</small>
          </div>
        </div>
      ))}

      {/* receiver phone */}
      <div className="phone pb">
        <div className="notch" />
        <div className="lock">
          <p className="clock">09:41</p>
          <p className="mono date">EJM · ISO 20022</p>
          {arrived ? (
            <div className="notif" key={amount}>
              <p className="mono">EJM Bank · pacs.002 · ACSC</p>
              <b>
                {p.notif} {money}
              </b>
              <small>{p.from}</small>
            </div>
          ) : (
            <p className="mono waiting">{phase === "rejected" ? "—" : p.waiting}</p>
          )}
        </div>
      </div>

      <div className="capsule" ref={cap}>
        ✉ pacs.008
      </div>

      <label className="fail-toggle">
        <input type="checkbox" checked={fail} disabled={phase === "sending"} onChange={(e) => setFail(e.target.checked)} />
        <span className="sw" />
        {p.fail}
      </label>
    </div>
  );
}
