import { useEffect, useRef, useState } from "react";
import { P } from "../store";
import { useT } from "../i18n";

// A usability test of a modern store chatbot. The visitor is the participant:
// they solve a task in version A (original) or B (redesign) and compare the metrics.
const EMPTY = { a: null, b: null };

export default function HciLab() {
  const T = useT();
  const h = T.hci;
  const pubs = T.publications;
  const [ver, setVer] = useState("b");
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState("menu");
  const [msgs, setMsgs] = useState([]);
  const [run, setRun] = useState({ start: 0, clicks: 0, errors: 0, marks: [] });
  const [results, setResults] = useState(EMPTY);
  const [now, setNow] = useState(0);
  const [paper, setPaper] = useState(null);
  const pupils = useRef([]);
  const page = useRef(null);
  const heat = useRef(null);
  const pts = useRef([]);
  const log = useRef(null);
  const touched = useRef(false);

  // Eyes of the eye-tracker follow the cursor.
  useEffect(() => {
    const move = (e) =>
      pupils.current.forEach((p) => {
        if (!p) return;
        const r = p.parentElement.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const a = Math.atan2(e.clientY - cy, e.clientX - cx);
        const d = Math.min(7, Math.hypot(e.clientX - cx, e.clientY - cy) / 40);
        p.style.transform = `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`;
      });
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // Heatmap of the cursor over the page, plus a gentle hint: scrolling opens the chat once.
  useEffect(() => {
    const cv = heat.current;
    const ctx = cv.getContext("2d");
    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = "source-over";
      pts.current = pts.current.filter((p) => (p.life -= 0.004) > 0);
      pts.current.forEach((p) => {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 34);
        g.addColorStop(0, `rgba(255,70,40,${0.16 * p.life})`);
        g.addColorStop(0.5, `rgba(255,190,60,${0.09 * p.life})`);
        g.addColorStop(1, "rgba(255,190,60,0)");
        ctx.fillStyle = g;
        ctx.fillRect(p.x - 34, p.y - 34, 68, 68);
      });
      if (!touched.current && (P.c3 || 0) > 0.3) {
        touched.current = true;
        setOpen(true);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  // Running clock while a task is in progress.
  useEffect(() => {
    if (!run.start || stage === "done") return undefined;
    const id = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, [run.start, stage]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [msgs]);

  const local = (e) => {
    const r = page.current.getBoundingClientRect();
    const s = r.width / page.current.offsetWidth;
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  };
  const onMove = (e) => {
    const { x, y } = local(e);
    pts.current.push({ x, y, life: 1 });
    if (pts.current.length > 260) pts.current.shift();
  };
  const onDown = (e) => {
    touched.current = true;
    if (stage === "done") return;
    const { x, y } = local(e);
    setRun((r) => ({ ...r, start: r.start || performance.now(), clicks: r.clicks + 1, marks: [...r.marks, { x, y }].slice(-9) }));
  };

  const reset = (v = ver) => {
    setVer(v);
    setOpen(false);
    setStage("menu");
    setMsgs([]);
    setRun({ start: 0, clicks: 0, errors: 0, marks: [] });
    pts.current = [];
  };

  const say = (user, bot) => setMsgs((m) => [...m, { me: true, text: user }, { me: false, text: bot }]);
  const miss = (user, bot) => {
    say(user, bot);
    setRun((r) => ({ ...r, errors: r.errors + 1 }));
  };
  const finish = (user) => {
    say(user, h.arrives);
    setStage("done");
    const secs = (performance.now() - (run.start || performance.now())) / 1000;
    setResults((res) => ({ ...res, [ver]: { time: secs, clicks: run.clicks, errors: run.errors } }));
  };

  const chips = stage === "order" ? ["#4821"] : stage === "more" ? h.moreA : stage === "done" ? [] : ver === "a" ? h.chipsA : h.chipsB;
  const pick = (i, label) => {
    if (stage === "order") return finish(label);
    if (ver === "b") {
      if (i === 0) {
        say(label, h.askOrder);
        return setStage("order");
      }
      return miss(label, i === 1 ? h.returns : h.human);
    }
    if (stage === "more") {
      if (i === 1) {
        say(label, h.askOrder);
        return setStage("order");
      }
      if (i === 2) {
        setMsgs((m) => [...m, { me: true, text: label }, { me: false, text: h.hello }]);
        return setStage("menu");
      }
      return miss(label, h.account);
    }
    if (i === 2) {
      setMsgs((m) => [...m, { me: true, text: label }, { me: false, text: "…" }]);
      return setStage("more");
    }
    return miss(label, h.lost);
  };

  const elapsed = run.start ? ((stage === "done" ? results[ver]?.time * 1000 + run.start : now) - run.start) / 1000 : 0;
  const fmt = (r) => (r ? [`${r.time.toFixed(1)}s`, r.clicks, r.errors] : ["—", "—", "—"]);

  return (
    <div className="hci">
      {/* browser window */}
      <div className="browser">
        <div className="chrome">
          <i />
          <i />
          <i />
          <span className="url mono">nova.shop/{ver === "a" ? "v1" : "v2"}</span>
        </div>
        <div className={`page v-${ver}`} ref={page} onPointerMove={onMove} onPointerDown={onDown}>
          <div className="site-head">
            <b>{h.shop}</b>
            <span />
            <span />
            <span />
          </div>
          <div className="banner">
            <span />
            <span />
          </div>
          <div className="grid4">
            {h.products.map((p, i) => (
              <div key={p} className="prod">
                <div className={`ph ph${i}`} />
                <small>{p}</small>
                <span />
              </div>
            ))}
          </div>

          <canvas className="heat" ref={heat} width="450" height="376" />
          <svg className="marks" viewBox="0 0 450 376">
            {run.marks.map((m, i) => (
              <g key={i}>
                <circle cx={m.x} cy={m.y} r="11" />
                <text x={m.x} y={m.y + 3.5}>{i + 1}</text>
              </g>
            ))}
          </svg>

          {open && (
            <div className="chat">
              <div className="chat-head">
                <span className="avatar">✦</span>
                <b>{h.bot}</b>
                <button onClick={() => setOpen(false)} aria-label={h.close}>
                  ✕
                </button>
              </div>
              <div className="chat-log" ref={log}>
                <p className="bot">{h.hello}</p>
                {msgs.map((m, i) => (
                  <p key={i} className={m.me ? "me" : "bot"}>
                    {m.text}
                  </p>
                ))}
              </div>
              <div className="chat-chips">
                {chips.map((c, i) => (
                  <button key={c} onClick={() => pick(i, c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button className="launcher" onClick={() => setOpen((v) => !v)} aria-label={h.help}>
            {ver === "b" && !open && <span className="tip">{h.help}</span>}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 5h16v11H9l-5 4z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      {/* eye tracker under the screen */}
      <div className="tracker">
        {[0, 1].map((i) => (
          <div className="eye" key={i}>
            <div className="pupil" ref={(el) => (pupils.current[i] = el)} />
          </div>
        ))}
        <span className="led r" />
        <span className="mono">REC</span>
      </div>

      {/* task card */}
      <div className="taskcard">
        <p className="mono k">
          {h.task} · {h.you}
        </p>
        <p className="tt">{h.taskText}</p>
        <p className={`mono st ${stage === "done" ? "ok" : ""}`}>{stage === "done" ? h.done : `⏱ ${elapsed.toFixed(1)}s · ${run.clicks} · ${run.errors}`}</p>
      </div>

      {/* A/B metrics */}
      <div className="abpanel">
        <div className="seg">
          {["a", "b"].map((v, i) => (
            <button key={v} className={ver === v ? "on" : ""} onClick={() => reset(v)}>
              {h.versions[i]}
            </button>
          ))}
        </div>
        <table className="mono">
          <thead>
            <tr>
              <th />
              {h.metrics.map((m) => (
                <th key={m}>{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {["a", "b"].map((v) => (
              <tr key={v} className={ver === v ? "cur" : ""}>
                <td>{v.toUpperCase()}</td>
                {fmt(results[v]).map((x, i) => (
                  <td key={i}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="abfoot">
          <span className="mono">{h.heat}</span>
          <button className="mono again" onClick={() => reset()}>
            ↺ {h.again}
          </button>
        </div>
      </div>

      {/* publications as paper sheets */}
      <p className="mono papers-lab">{h.papers}</p>
      {pubs.map((p, i) => (
        <button key={p.title} className={`pub p${i}`} onClick={() => setPaper(i)}>
          <span className="mono pk">{["JIHCI · 2023", "CEUR · 2022"][i]}</span>
          <b>{p.title}</b>
          <i />
          <i />
          <i />
          <span className="mono rd">{h.read} →</span>
        </button>
      ))}
      {paper !== null && (
        <div className="pub-open" role="dialog" aria-label={pubs[paper].title}>
          <p className="mono pk">{pubs[paper].kicker}</p>
          <h3>{pubs[paper].title}</h3>
          <p>{pubs[paper].body}</p>
          <button className="mono again" onClick={() => setPaper(null)}>
            ✕ {h.close}
          </button>
        </div>
      )}
    </div>
  );
}
