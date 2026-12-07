import { useEffect, useRef, useState } from "react";
import Knob from "./Knob";
import TagIcon from "./TagIcon";
import { GitHubIcon, LinkedInIcon, MailIcon } from "./Icons";
import { EMAIL, GITHUB, LINKEDIN } from "../content";
import { useT } from "../i18n";
import { K, reduceMotion, setupCanvas } from "../store";


export default function Hero({ onJump }) {
  const t = useT();
  const hero = t.hero;
  const chapters = t.chapters;
  const BOOT = ["EJM-2026 · SIGNAL ANALYST", ...hero.boot];
  const [lines, setLines] = useState(0);
  const [on, setOn] = useState(false);
  const wave = useRef(null);

  useEffect(() => {
    if (reduceMotion()) {
      setLines(5);
      setOn(true);
      return undefined;
    }
    const timers = [0, 1, 2, 3, 4].map((_, i) => setTimeout(() => setLines(i + 1), 400 + i * 380));
    timers.push(setTimeout(() => setOn(true), 400 + 5 * 380 + 300));
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    let c = setupCanvas(wave.current);
    const onResize = () => (c = setupCanvas(wave.current));
    window.addEventListener("resize", onResize);
    let t = 0;
    let frame = 0;
    const draw = () => {
      const { ctx, w, h } = c;
      ctx.clearRect(0, 0, w, h);
      const mid = h / 2;
      const amp = 8 + K.heroAmp * (h / 2 - 16);
      const f = 0.004 + K.heroFreq * 0.03;
      // faint baseline
      ctx.strokeStyle = "rgba(29,63,191,.14)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.stroke();
      ctx.setLineDash([]);
      // noise on the left settles into a clean wave on the right
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const q = Math.min(1, x / (w * 0.55));
        const clean = Math.sin(x * f - t * 0.045) * amp;
        const noise = (Math.random() - 0.5) * amp * 1.4;
        const y = mid + clean * (0.35 + 0.65 * q) + noise * (1 - q) * 0.6;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = "#1d3fbf";
      ctx.shadowColor = "rgba(29,63,191,.45)";
      ctx.shadowBlur = 8;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.shadowBlur = 0;
      t += 1;
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section className="hero" id="top" data-room="#f3efe6" data-theme="light">
      <div className="hero-copy">
        <p className="kick">
          <span className="led red" /> {hero.nowPre} <img className="scotia-s" src={`${import.meta.env.BASE_URL}scotia-s.png`} alt="" /> <b className="scotia">Scotiabank · ScotiaTech</b>
        </p>
        <h1>
          Elmer José
          <br />
          <span>Muñoz.</span>
        </h1>
        <p className="role">
          <b>{hero.title}</b> · {hero.rest}
        </p>
        <p className="lead">{hero.lead}</p>
        <div className="ctas">
          <a className="btn pri" href={`mailto:${EMAIL}`}>
            <MailIcon /> {hero.cta}
          </a>
          <a className="btn ico2 li" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
          <a className="btn ico2 gh" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GitHubIcon />
          </a>
        </div>
        <div className="chips">
          {hero.chips.map((c) => (
            <span key={c}>
              <TagIcon tag={c} />
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className={`monitor beige ${on ? "on" : ""}`}>
        <p className="lab plate">EJM-2026 · SIGNAL ANALYST</p>
        <div className="crt">
          <div className="gl">
            <img src={`${import.meta.env.BASE_URL}profile.jpg`} alt="Elmer José Muñoz Zúñiga" />
            <div className="boot">
              {BOOT.slice(0, lines).map((l, i) => (
                <div key={i} className={`boot-line ${i === 0 ? "am" : ""}`}>
                  {l}
                </div>
              ))}
            </div>
            <div className="shade" />
            <p className="status ph">&gt; {on ? hero.status[1] : hero.status[0]}_</p>
          </div>
        </div>
        <div className="ctrl">
          <Knob id="heroAmp" size={46} label="AMP" />
          <Knob id="heroFreq" size={46} label="FREQ" />
          <span className="hint dim">{hero.knobs} ↓</span>
          <span className="lab power">
            <span className="led g" /> POWER
          </span>
        </div>
        <span className="screw" style={{ right: 14, top: 14 }} />
      </div>

      <div className="shelf">
        <p className="lbl">{hero.shelf}</p>
        {chapters.map((c) => (
          <button key={c.id} className="chap-card" style={{ background: c.card.bg, color: c.card.fg }} onClick={() => onJump(c.id)}>
            <b>{c.card.icon}</b>
            <span>
              {c.card.year}
              <em>{c.card.name}</em>
            </span>
          </button>
        ))}
      </div>
      <div className="wave-band">
        <p className="mono wave-lab">{hero.wave}</p>
        <canvas className="hero-wave" ref={wave} />
      </div>
    </section>
  );
}
