import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Hero from "./components/Hero";
import Chapter from "./components/Chapter";
import Oscilloscope from "./components/Oscilloscope";
import Radar from "./components/Radar";
import HciLab from "./components/HciLab";
import ReqMachine from "./components/ReqMachine";
import Payments from "./components/Payments";
import Contact from "./components/Contact";
import { GitHubIcon, LinkedInIcon } from "./components/Icons";
import { GITHUB, LINKEDIN, chapters } from "./content";
import { P, reduceMotion } from "./store";

gsap.registerPlugin(ScrollTrigger);

const STAGES = {
  c1: { el: <Oscilloscope />, w: 660, h: 560 },
  c2: { el: <Radar />, w: 660, h: 560 },
  c3: { el: <HciLab />, w: 660, h: 560 },
  c4: { el: <ReqMachine />, w: 620, h: 800 },
  c5: { el: <Payments />, w: 700, h: 720, length: 220 },
};

export default function App() {
  const bg = useRef(null);
  const lenis = useRef(null);
  const [step, setStep] = useState(-1);
  const [fill, setFill] = useState(0);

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
            document.body.classList.toggle("dark", el.dataset.theme === "dark");
            document.querySelector('meta[name="theme-color"]')?.setAttribute("content", el.dataset.room);
            const i = chapters.findIndex((c) => c.id === el.id);
            setStep(el.id === "top" ? -1 : el.id === "contacto" ? 5 : i);
          },
        });
      });
    });
    const t = setInterval(() => {
      const i = Math.max(0, step);
      setFill(step < 0 ? 0 : Math.min(96, (i + (step < 5 ? P[`c${i + 1}`] || 0 : 0)) * 24));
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
    <>
      <div className="bg" ref={bg} />
      <header className="top">
        <button className="name" onClick={() => jump("top")}>
          ELMER JOSÉ MUÑOZ
        </button>
        <nav>
          <button onClick={() => jump("c1")}>Trayectoria</button>
          <button onClick={() => jump("c3")}>Publicaciones</button>
          <button onClick={() => jump("contacto")}>Contacto</button>
        </nav>
        <a className="ico" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn">
          <LinkedInIcon />
        </a>
        <a className="ico" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
          <GitHubIcon />
        </a>
        <div className="lang" aria-label="Idioma">
          <span className="on">ES</span>
          <span>EN</span>
          <span>IT</span>
        </div>
      </header>

      <nav className={`rail ${step >= 0 && step < 5 ? "show" : ""}`} aria-label="Trayectoria">
        <div className="ln" />
        <div className="fill" style={{ height: `${fill}%` }} />
        {chapters.map((c, i) => (
          <button key={c.id} style={{ top: `${i * 24}%` }} className={i < step ? "done" : i === step ? "cur" : ""} onClick={() => jump(c.id)}>
            <i />
            <span>
              {c.rail[0]}
              <small>{c.rail[1]}</small>
            </span>
          </button>
        ))}
      </nav>
      <div className="scrollhint">
        <i />
        <span>{step < 0 ? "baja para empezar" : step >= 5 ? "fin del recorrido" : "sigue bajando"}</span>
      </div>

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
    </>
  );
}
