import { Fragment, useEffect, useState } from "react";
import { DEFAULT_LANGUAGE, LANGUAGES, translations } from "./i18n";

// The classic CV: the same content as the original site, laid out as a formal,
// printable curriculum (serif headings, thin rules, dates on the right).

const BASE = import.meta.env.BASE_URL;
const EMAIL = "elmerjmz128@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/el-jose/";
const GITHUB = "https://github.com/Ejmz216";
const IELTS = "https://drive.google.com/file/d/1vvswzrBTQ6oyDNxcGPo5t1OQfWVv_Ibi/view?usp=sharing";

const EXTRA = {
  en: { interactive: "Interactive version", print: "Print / PDF", contact: "Contact", projects: "Projects", visit: "Visit", code: "Code", level: "Level", values: "What I bring" },
  es: { interactive: "Versión interactiva", print: "Imprimir / PDF", contact: "Contacto", projects: "Proyectos", visit: "Ver", code: "Código", level: "Nivel", values: "Lo que aporto" },
  it: { interactive: "Versione interattiva", print: "Stampa / PDF", contact: "Contatti", projects: "Progetti", visit: "Apri", code: "Codice", level: "Livello", values: "Cosa porto" },
};

const JOBS = [
  { id: "scotiabank", company: "Scotiabank", team: "ScotiaTech", role: "Business Solutions Associate · IT Business Analyst", logo: "scotia-s.png" },
  { id: "bpo", company: "BPO Labs S.A.S", role: "IT Business Analyst · Project Manager", logo: "bpolabs.png" },
];
const ABBR = { en: ["L", "R", "S", "W"], es: ["Escu.", "Lect.", "Conv.", "Escr."], it: ["Asc.", "Let.", "Parl.", "Scr."] };
const SKILLS = ["business", "banking", "process", "data", "tools"];
const VALUES = ["business", "data", "payments", "process", "people", "software"];
const LANGS = [
  { id: "es", level: "native", skills: { listening: "native", reading: "native", speaking: "native", writing: "native" } },
  { id: "en", level: "C1", link: IELTS, skills: { listening: "C2", reading: "C2", speaking: "C1", writing: "C1" } },
  { id: "pt", level: "A2", skills: { listening: "A2", reading: "A2", speaking: "A2", writing: "A2" } },
];
const CERTS = [
  { id: "ielts", name: "IELTS Academic", issuer: "British Council / IELTS · 2026", link: IELTS },
  { id: "leanSixSigma", name: "Lean Six Sigma", issuer: "The Council for Six Sigma Certification · 2025" },
];
const PUBS = [
  {
    id: "chatbots",
    year: "2023",
    reference:
      "Muñoz, E. J., Bravo, J. D., Collazos, C. A., & Torres, D. (2023). Evaluating User Experience in Web Chatbots Interactions: A Case Study in the Colombian Context. IX Iberoamerican Conference on Human Computer Interaction (JIHCI 2023). Universidad Nacional de La Matanza (UNLaM).",
  },
  {
    id: "petlify",
    year: "2022",
    reference:
      "Omen, I., Daza, L. S., Muñoz, E. J., & Bravo, J. D. (2022). Petlify: A Prototype of Hardware and Mobile Application to Reduce Nomophobia in a Controlled and Conscious Way in Young Students or Workers. CEUR Workshop Proceedings.",
  },
];
const PROJECTS = [{ id: "paymentLab", title: "Aula Libre de Pagos", href: "https://ejmz216.github.io/payment-lab/", code: "https://github.com/Ejmz216/payment-lab" }];

function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>
  );
}

// The author's name is highlighted inside each citation.
function Citation({ text }) {
  const parts = text.split("Muñoz, E. J.");
  return parts.map((p, i) => (
    <Fragment key={i}>
      {i > 0 && <u>Muñoz, E. J.</u>}
      {p}
    </Fragment>
  ));
}

function Section({ title, children }) {
  return (
    <section className="cv-sec">
      <h2>{title}</h2>
      <div className="cv-body">{children}</div>
    </section>
  );
}

const pick = () => {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (translations[q]) return q;
    const saved = localStorage.getItem("ejm-lang");
    if (translations[saved]) return saved;
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_LANGUAGE;
};

export default function ClassicCV() {
  const [lang, setLang] = useState(pick);
  const [dark, setDark] = useState(false);
  const t = translations[lang];
  const x = EXTRA[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `Elmer José Muñoz Zúñiga · CV`;
    try {
      localStorage.setItem("ejm-lang", lang);
    } catch {
      /* ignore */
    }
  }, [lang]);
  useEffect(() => {
    document.body.classList.toggle("cv-dark", dark);
  }, [dark]);

  return (
    <>
      <div className="toolbar">
        <a className="tb-link" href={`${BASE}?lang=${lang}`}>
          ← {x.interactive}
        </a>
        <div className="tb-right">
          <div className="tb-lang" role="group" aria-label={t.ui.language}>
            {LANGUAGES.map((l) => (
              <button key={l.code} className={l.code === lang ? "on" : ""} aria-pressed={l.code === lang} onClick={() => setLang(l.code)} title={l.name}>
                {l.label}
              </button>
            ))}
          </div>
          <button className="tb-btn" onClick={() => setDark((d) => !d)} aria-label={dark ? t.ui.toLight : t.ui.toDark}>
            {dark ? "☀" : "☾"}
          </button>
          <button className="tb-btn wide" onClick={() => window.print()}>
            ⎙ {x.print}
          </button>
        </div>
      </div>

      <main className="sheet">
        <header className="cv-head">
          <div>
            <h1>
              Elmer José <span>Muñoz Zúñiga</span>
            </h1>
            <p className="cv-role">{t.hero.role}</p>
            <p className="cv-eng">{t.hero.engineer}</p>
            <ul className="cv-contact">
              <li>
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </li>
              <li>
                <a href={LINKEDIN}>linkedin.com/in/el-jose</a>
              </li>
              <li>
                <a href={GITHUB}>github.com/Ejmz216</a>
              </li>
            </ul>
          </div>
          <img className="cv-photo" src={`${BASE}profile.jpg`} alt="Elmer José Muñoz Zúñiga" />
        </header>

        <Section title={t.labels.about}>
          <p className="lead">{t.about.lead}</p>
          <p>
            <Rich text={t.about.body} />
          </p>
          <p className="values">
            <span>{x.values}:</span>{" "}
            {VALUES.map((v, i) => (
              <Fragment key={v}>
                {i > 0 && " · "}
                <em>{t.principles[v].value}</em>
              </Fragment>
            ))}
          </p>
        </Section>

        <Section title={t.sections.experience}>
          {JOBS.map((j) => {
            const job = t.jobs[j.id];
            return (
              <article className="entry" key={j.id}>
                <div className="entry-top">
                  <h3>
                    <img className={`mini-logo ${j.id}`} src={`${BASE}${j.logo}`} alt="" />
                    {j.company}
                    {j.team && <span className="team"> · {j.team}</span>}
                  </h3>
                  <span className="date">{job.period}</span>
                </div>
                <p className="role">{j.role}</p>
                <ul>
                  {job.highlights.map((h) => (
                    <li key={h}>
                      <Rich text={h} />
                    </li>
                  ))}
                </ul>
                <p className="kw">{job.tags.join(" · ")}</p>
              </article>
            );
          })}
          <article className="entry">
            <div className="entry-top">
              <h3>{t.timeline.idis.company}</h3>
              <span className="date">{t.timeline.idis.period}</span>
            </div>
            <p className="role">{t.timeline.idis.role}</p>
            <p>{t.timeline.idis.summary}</p>
          </article>
        </Section>

        <Section title={t.labels.education}>
          <article className="entry">
            <div className="entry-top">
              <h3>
                <img className="mini-logo uni" src={`${BASE}unicauca-emblem.png`} alt={t.education.emblemAlt} />
                Universidad del Cauca
              </h3>
              <span className="date">2016 – 2023</span>
            </div>
            <p className="role">{t.education.degree}</p>
            <p className="sub">
              {t.education.emphasis} · {t.education.research}
            </p>
            <p>
              <Rich text={t.education.body} />
            </p>
          </article>
        </Section>

        <Section title={t.sections.publications}>
          <ol className="pubs">
            {PUBS.map((p) => (
              <li key={p.id}>
                <span className="date">{p.year}</span>
                <p className="ref">
                  <Citation text={p.reference} />
                </p>
                <p className="abstract">
                  {t.publications[p.id].venue} {t.publications[p.id].description}
                </p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title={t.labels.skills}>
          <dl className="skills">
            {SKILLS.map((s) => (
              <Fragment key={s}>
                <dt>{t.skills[s].title}</dt>
                <dd>{t.skills[s].items.join(", ")}</dd>
              </Fragment>
            ))}
          </dl>
        </Section>

        <div className="two">
          <Section title={t.labels.certifications}>
            {CERTS.map((c) => (
              <div className="cert" key={c.id}>
                <p>
                  <strong>{c.name}</strong> — {t.certifications[c.id].detail}
                </p>
                <p className="sub">
                  {c.issuer}
                  {c.link && (
                    <>
                      {" · "}
                      <a href={c.link}>{t.ui.viewCredential}</a>
                    </>
                  )}
                </p>
              </div>
            ))}
          </Section>
          <Section title={t.labels.languages}>
            <table className="langs">
              <thead>
                <tr>
                  <th />
                  <th>{x.level}</th>
                  {["listening", "reading", "speaking", "writing"].map((k, i) => (
                    <th key={k} title={t.languages.skills[k]}>
                      {ABBR[lang][i]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {LANGS.map((l) => (
                  <tr key={l.id}>
                    <td>{t.languages.names[l.id]}</td>
                    <td>{l.link ? <a href={l.link}>{l.level}</a> : l.level === "native" ? t.languages.native : l.level}</td>
                    {["listening", "reading", "speaking", "writing"].map((k) => (
                      <td key={k}>{l.skills[k] === "native" ? "—" : l.skills[k]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="sub legend">{["listening", "reading", "speaking", "writing"].map((k, i) => `${ABBR[lang][i]} ${t.languages.skills[k]}`).join(" · ")}</p>
          </Section>
        </div>

        <Section title={t.sections.volunteering}>
          <article className="entry">
            <div className="entry-top">
              <h3>{t.volunteering.lcoy.title}</h3>
              <span className="date">{t.volunteering.lcoy.period}</span>
            </div>
            <p>{t.volunteering.lcoy.body}</p>
            <div className="photos" aria-label={t.volunteering.lcoy.photosLabel}>
              {[1, 2, 3].map((n, i) => (
                <img key={n} src={`${BASE}img/lcoy-${n}.jpg`} alt={t.volunteering.lcoy.photos[i]} loading="lazy" />
              ))}
            </div>
          </article>
          <article className="entry">
            <div className="entry-top">
              <h3>IEEE AESS · Universidad del Cauca</h3>
              <span className="date">{t.volunteering.ieee.period}</span>
            </div>
            <p>{t.volunteering.ieee.body}</p>
          </article>
        </Section>

        <Section title={x.projects}>
          {PROJECTS.map((p) => (
            <p key={p.id}>
              <strong>{p.title}</strong> — {t.projects[p.id].description} · <a href={p.href}>{x.visit}</a> · <a href={p.code}>{x.code}</a>
            </p>
          ))}
        </Section>

        <footer className="cv-foot">
          <span>© 2026 Elmer José Muñoz Zúñiga · {t.footer.updated}</span>
          <span>{t.footer.starWars}</span>
        </footer>
      </main>
    </>
  );
}
