import { useEffect, useRef, useState } from "react";
import Knob from "./Knob";
import { GitHubIcon, LinkedInIcon, MailIcon } from "./Icons";
import { EMAIL, GITHUB, LINKEDIN, chapters, hero } from "../content";
import { K, reduceMotion, setupCanvas } from "../store";

const BOOT = ["EJM-2026 · SIGNAL ANALYST", "> encendiendo ... OK", "> calibrando canales ... OK", "> cargando perfil: Elmer José Muñoz ... OK", "> señal enganchada ... OK"];

export default function Hero({ onJump }) {
  const [lines, setLines] = useState(0);
  const [on, setOn] = useState(false);
  const wave = useRef(null);

  useEffect(() => {
    if (reduceMotion()) {
      setLines(BOOT.length);
      setOn(true);
      return undefined;
    }
    const timers = BOOT.map((_, i) => setTimeout(() => setLines(i + 1), 400 + i * 380));
    timers.push(setTimeout(() => setOn(true), 400 + BOOT.length * 380 + 300));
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
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const q = x / w;
        const y =
          h / 2 +
          Math.sin(x * (0.01 + K.heroFreq * 0.03) - t * 0.04) * (10 + K.heroAmp * 34) * q +
          (1 - q) * (Math.random() - 0.5) * 28 * (1 - K.heroAmp * 0.5);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = "rgba(29,63,191,.4)";
      ctx.lineWidth = 2;
      ctx.stroke();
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
          <span className="led g" /> {hero.now}
        </p>
        <h1>
          Elmer José
          <br />
          <span>Muñoz.</span>
        </h1>
        <p className="role">{hero.role}</p>
        <p className="lead">{hero.lead}</p>
        <div className="ctas">
          <a className="btn pri" href={`mailto:${EMAIL}`}>
            <MailIcon /> Escríbeme
          </a>
          <a className="btn ico2" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
          <a className="btn ico2" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GitHubIcon />
          </a>
        </div>
        <div className="chips">
          {hero.chips.map((c) => (
            <span key={c}>{c}</span>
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
                <div key={l} className={`boot-line ${i === 0 ? "am" : ""}`}>
                  {l}
                </div>
              ))}
            </div>
            <div className="shade" />
            <p className="status ph">&gt; {on ? "señal enganchada" : "encendiendo"}_</p>
          </div>
        </div>
        <div className="ctrl">
          <Knob id="heroAmp" size={46} />
          <Knob id="heroFreq" size={46} />
          <span className="hint dim">gira las perillas</span>
          <span className="lab power">
            <span className="led g" /> POWER
          </span>
        </div>
        <span className="screw" style={{ right: 14, top: 14 }} />
      </div>

      <div className="shelf">
        <p className="lbl">Mi trayectoria en 5 objetos · baja para empezar ↓</p>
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
      <canvas className="hero-wave" ref={wave} />
    </section>
  );
}
