import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Hero from "./components/Hero";
import Chapter from "./components/Chapter";
import Oscilloscope from "./components/Oscilloscope";
import HciLab from "./components/HciLab";
import ReqMachine from "./components/ReqMachine";
import Payments from "./components/Payments";
import Contact from "./components/Contact";
import { GitHubIcon, LinkedInIcon } from "./components/Icons";
import { GITHUB, LINKEDIN } from "./content";
import { LANGS, LangCtx, lang } from "./i18n";
import { TEXT } from "./content";
import { P, reduceMotion } from "./store";

gsap.registerPlugin(ScrollTrigger);

const IDS = ["c1", "c3", "c4", "c5"];
const N = IDS.length;
const GAP = 96 / (N - 1);

const STAGES = {
  c1: { el: <Oscilloscope />, w: 660, h: 700 },
  c3: { el: <HciLab />, w: 660, h: 560 },
  c4: { el: <ReqMachine />, w: 660, h: 600 },
  c5: { el: <Payments />, w: 700, h: 640, length: 180 },
};

export default function App() {
  const bg = useRef(null);
  const lenis = useRef(null);
  const [step, setStep] = useState(-1);
  const [fill, setFill] = useState(0);
  const [lng, setLng] = useState(lang.cur);
  const [solid, setSolid] = useState(false);
  const t = TEXT[lng];
  const chapters = t.chapters;

  const changeLang = (l) => {
    lang.cur = l;
    setLng(l);
    try {
      localStorage.setItem("ejm-lang", l);
    } catch {
      /* ignore */
    }
  };
  useEffect(() => {
    document.documentElement.lang = lng;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [lng]);

  // Header gets a solid backing once the page moves.
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Smooth scroll, synced with ScrollTrigger.
  useEffect(() => {
    if (reduceMotion()) return undefined;
    const l = new Lenis({ lerp: 0.1 });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const raf = (time) => l.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      l.destroy();
    };
  }, []);

  // Room colour, light/dark text and the year rail follow the section in view.
  useEffect(() => {
    const ctx = gsap.context(() => {
      document.querySelectorAll("[data-room]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => {
            if (!self.isActive) return;
            bg.current.style.backgroundColor = el.dataset.room;
            document.documentElement.style.setProperty("--room", el.dataset.room);
            document.body.classList.toggle("dark", el.dataset.theme === "dark");
            document.querySelector('meta[name="theme-color"]')?.setAttribute("content", el.dataset.room);
            const i = IDS.indexOf(el.id);
            setStep(el.id === "top" ? -1 : el.id === "contacto" ? N : i);
          },
        });
      });
    });
    const t = setInterval(() => {
      const i = Math.max(0, step);
      setFill(step < 0 ? 0 : Math.min(96, (i + (step < N ? P[IDS[i]] || 0 : 0)) * GAP));
    }, 120);
    return () => {
      ctx.revert();
      clearInterval(t);
    };
  }, [step]);

  const jump = (id) => {
    const target = document.getElementById(id);
    if (lenis.current) lenis.current.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <LangCtx.Provider value={lng}>
      <div className="bg" ref={bg} />
      <header className={`top ${solid ? "solid" : ""}`}>
        <button className="name" onClick={() => jump("top")}>
          ELMER JOSÉ MUÑOZ
        </button>
        <nav>
          <button onClick={() => jump("c1")}>{t.ui.nav[0]}</button>
          <button onClick={() => jump("c3")}>{t.ui.nav[1]}</button>
          <button onClick={() => jump("contacto")}>{t.ui.nav[2]}</button>
          <a className="classic" href={`${import.meta.env.BASE_URL}classic/?lang=${lng}`}>
            {t.ui.classic}
          </a>
        </nav>
        <a className="ico li" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn">
          <LinkedInIcon />
        </a>
        <a className="ico gh" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
          <GitHubIcon />
        </a>
        <div className="lang" role="group" aria-label={t.ui.langLabel}>
          {LANGS.map((l) => (
            <button key={l} className={l === lng ? "on" : ""} aria-pressed={l === lng} onClick={() => changeLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <nav className={`rail ${step >= 0 && step < N ? "show" : ""}`} aria-label={t.ui.nav[0]}>
        <div className="ln" />
        <div className="fill" style={{ height: `${fill}%` }} />
        {chapters.map((c, i) => (
          <button key={c.id} style={{ top: `${i * GAP}%` }} className={i < step ? "done" : i === step ? "cur" : ""} onClick={() => jump(c.id)}>
            <i />
            <span>
              {c.rail[0]}
              <small>{c.rail[1]}</small>
            </span>
          </button>
        ))}
      </nav>
      <div className={`scrollhint ${step < 0 ? "away" : ""}`}>
        <i />
        <span>{step >= N ? t.ui.hint[2] : t.ui.hint[1]}</span>
      </div>
      <button className={`totop ${step >= N ? "show" : ""}`} onClick={() => jump("top")}>
        ↑ {t.ui.top}
      </button>

      <main>
        <Hero onJump={jump} />
        {chapters.map((c) => {
          const s = STAGES[c.id];
          return (
            <Chapter key={c.id} data={c} stageW={s.w} stageH={s.h} length={s.length || 160}>
              {s.el}
            </Chapter>
          );
        })}
        <Contact />
      </main>
    </LangCtx.Provider>
  );
}
