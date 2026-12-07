import { useEffect, useRef, useState } from "react";
import { P, seg } from "../store";
import { useT } from "../i18n";

// A business ask turns into a user story, criteria, a SQL check and an automated report.
// The finished card then travels across a small board: Backlog → Sprint → Done.
export default function ReqMachine() {
  const T = useT();
  const r = T.req;
  const reqs = T.requirements;
  const [idx, setIdx] = useState(0);
  const [p, setP] = useState(0);
  const [col, setCol] = useState(0);
  const [done, setDone] = useState([]);
  const [drag, setDrag] = useState(null);
  const anim = useRef(null);
  const cols = useRef([]);
  const req = reqs[idx % reqs.length];

  // First request follows the scroll; later ones play on their own.
  useEffect(() => {
    let frame = 0;
    let last = -1;
    const tick = () => {
      const v = anim.current ? Math.min(1, (performance.now() - anim.current) / 4200) : seg(P.c4 || 0, 0.05, 0.8);
      if (Math.abs(v - last) > 0.004) {
        last = v;
        setP(v);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  const ready = p >= 0.9;
  const story = `${r.as} ${req.who}, ${r.want} ${req.want}, ${r.so} ${req.so}.`;
  const typed = story.slice(0, Math.round(seg(p, 0.25, 0.55) * story.length));

  const deliver = () => {
    setDone((d) => [...d, req.id]);
    setTimeout(() => {
      setIdx((i) => i + 1);
      setCol(0);
      anim.current = performance.now();
    }, 900);
  };
  const moveTo = (c) => {
    if (!ready || col === 2) return;
    const next = Math.max(col, Math.min(2, c));
    setCol(next);
    if (next === 2) deliver();
  };

  const colAt = (y) => cols.current.findIndex((el) => el && y >= el.getBoundingClientRect().top && y <= el.getBoundingClientRect().bottom);
  const startDrag = (e) => {
    if (!ready || col === 2) return;
    e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    const scale = e.currentTarget.getBoundingClientRect().width / e.currentTarget.offsetWidth;
    let moved = false;
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      moved = true;
      setDrag({ dx: (ev.clientX - sx) / scale, dy: (ev.clientY - sy) / scale });
    };
    const up = (ev) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      if (!moved) return moveTo(col + 1);
      const c = colAt(ev.clientY);
      if (c >= 0) moveTo(c);
      return undefined;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className="studio">
      {/* the business ask arrives as a chat message */}
      <div className="msg" key={`m${idx}`} style={{ opacity: seg(p, 0, 0.12), transform: `translateY(${(1 - seg(p, 0, 0.12)) * 16}px)` }}>
        <span className="av">{req.who[0].toUpperCase()}</span>
        <div>
          <p className="mono who">
            {r.from} <span>09:41</span>
          </p>
          <p className="ask">“{req.ask}”</p>
        </div>
      </div>
      <div className="wire" style={{ transform: `scaleY(${seg(p, 0.1, 0.2)})` }} />

      {/* the requirement takes shape */}
      <div className="builder">
        <div className="bhead">
          <b className="mono">{req.id}</b>
          <span>{r.builder}</span>
          <em className={`status ${ready ? "ok" : ""}`}>{ready ? `✓ ${r.ready}` : `● ${r.draft}`}</em>
        </div>
        <div className="steps2">
          {r.steps.map((s, i) => (
            <span key={s} className={p > 0.15 + i * 0.14 ? "on" : ""}>
              {p > 0.15 + i * 0.14 ? "✓" : i + 1} {s}
            </span>
          ))}
        </div>
        <p className="mono lab2">{r.story}</p>
        <p className="storytxt">
          {typed}
          {typed.length < story.length && p > 0.25 && <i className="caret" />}
        </p>
        <p className="mono lab2">{r.criteria}</p>
        <ul className="crit">
          {req.criteria.map((c, i) => (
            <li key={c} className={p > 0.55 + i * 0.07 ? "on" : ""}>
              <span />
              {c}
            </li>
          ))}
        </ul>
        <pre className={`code ${p > 0.45 ? "on" : ""}`}>
          <span className="kw">{req.sql.split(" ")[0]}</span> {req.sql.split(" ").slice(1).join(" ")}
        </pre>
        <pre className={`code sh ${p > 0.75 ? "on" : ""}`}>
          $ python report.py <span className="ok">✓ 28 min</span>
        </pre>
      </div>

      {/* the board */}
      <div className="kboard">
        {r.board.map((name, c) => (
          <div key={name} className={`kcol ${drag ? "dropzone" : ""}`} ref={(el) => (cols.current[c] = el)}>
            <p className="mono khead">
              {name} <span>{c === 2 ? done.length : c === col && ready ? 1 : 0}</span>
            </p>
            {c === 2 &&
              done.slice(-3).map((id, i) => (
                <div key={`${id}-${i}`} className="mini" style={{ top: 34 + i * 7, transform: `rotate(${i % 2 ? 2 : -2}deg)` }}>
                  ✓ {id}
                </div>
              ))}
            {ready && c === col && (
              <div
                className={`kcard ${col === 2 ? "landed" : ""}`}
                onPointerDown={startDrag}
                style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px) rotate(3deg)`, zIndex: 9, transition: "none" } : undefined}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && moveTo(col + 1)}
              >
                <p className="mono kid">
                  {req.id} <span className={`pill c${col}`}>{name}</span>
                </p>
                <p className="kt">{req.want}</p>
                <p className="mono kmeta">
                  ✓ {req.criteria.length} · SQL · PY {col < 2 && <b>{r.move}</b>}
                </p>
              </div>
            )}
          </div>
        ))}
        <p className="mono kfoot">
          {done.length} {r.delivered}
          {col === 2 && <span> · {r.next}</span>}
        </p>
      </div>
    </div>
  );
}
