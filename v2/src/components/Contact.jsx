import { useState } from "react";
import Flap from "./Flap";
import { GitHubIcon, LinkedInIcon } from "./Icons";
import { EMAIL, GITHUB, LINKEDIN } from "../content";

export default function Contact() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  const send = () => {
    setSent(true);
    setTimeout(() => {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Hola Elmer${name ? ` · ${name}` : ""}`)}&body=${encodeURIComponent(msg)}`;
    }, 600);
  };
  return (
    <section className="contact" id="contacto" data-room="#1238b0" data-theme="dark">
      <div className="wrap">
        <p className="mono kick2">ÚLTIMA SALIDA · TU MENSAJE</p>
        <h2>¿Hablamos?</h2>
        <div className="cboard">
          <div className="cb-row">
            <Flap text={sent ? "ENVIO" : "09:46"} tone={sent ? "g" : "a"} />
            <Flap text="TU>EJM" tone="b" />
            <span className="led a" />
          </div>
          <input placeholder="Tu nombre" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          <textarea placeholder="Cuéntame en qué puedo ayudarte" maxLength={800} value={msg} onChange={(e) => setMsg(e.target.value)} />
          <div className="cb-row">
            <button className="key on send" onClick={send}>
              ENVIAR ✉
            </button>
            <a className="ico inv" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
            <a className="ico inv" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub">
              <GitHubIcon />
            </a>
            <span className="mono mail">{EMAIL}</span>
          </div>
        </div>
        <div className="foot">
          <span>© 2026 Elmer José Muñoz Zúñiga</span>
          <a href="/eljose/">Ver la hoja de vida clásica ↗</a>
          <span>May the data be with you.</span>
        </div>
      </div>
    </section>
  );
}
