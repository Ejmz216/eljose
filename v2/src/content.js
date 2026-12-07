// Texts for the new site. Spanish first; EN/IT come later.

export const EMAIL = "elmerjmz128@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/el-jose/";
export const GITHUB = "https://github.com/Ejmz216";

export const hero = {
  now: "Actualmente en Scotiabank · ScotiaTech",
  role: "IT Business Analyst · Ingeniero en Electrónica y Telecomunicaciones",
  lead: "Analista de negocio e ingeniero donde se encuentran los procesos de negocio, los datos, el software y el diseño centrado en el usuario.",
  chips: ["ISO 20022", "Sistemas de pago", "Requerimientos", "Python · SQL", "HCI"],
};

export const chapters = [
  {
    id: "c1",
    room: "#3b2a1d",
    theme: "dark",
    card: { icon: "∿", year: "2016", name: "Osciloscopio", bg: "#3b2a1d", fg: "#f3d7a8" },
    rail: ["2016", "Electrónica"],
    kicker: "2016 — 2023 · ELECTRÓNICA",
    title: "Empecé por el hardware.",
    org: "Universidad del Cauca",
    dates: "2016 — 2023",
    role: "Ingeniería Electrónica y Telecomunicaciones",
    items: [
      "Formación en <strong>tecnologías de la información y las comunicaciones</strong>: electrónica, computación y sistemas de telecomunicaciones.",
      "Énfasis en <strong>Telemática</strong> y <strong>Gestión de Proyectos</strong>.",
      "Lo primero fue entender cómo se comporta una señal; todo lo demás vino después.",
    ],
    tags: ["Electrónica", "Telecomunicaciones", "Gestión de proyectos"],
    tips: ["gira amplitud, frecuencia, fase y ruido", "haz clic en CH1 para desconectar el cable", "al bajar, el filtro limpia la señal"],
  },
  {
    id: "c2",
    room: "#0c1a3d",
    theme: "dark",
    card: { icon: "◎", year: "2016–23", name: "Radar", bg: "#0c1a3d", fg: "#9dffc2" },
    rail: ["2016–23", "Telemática"],
    kicker: "2016 — 2023 · TELEMÁTICA Y PROGRAMACIÓN",
    title: "Después, las redes y el código.",
    org: "Universidad del Cauca",
    dates: "énfasis en Telemática",
    role: "Redes · software · bases de datos",
    items: [
      "<strong>Redes</strong> y sistemas de telecomunicaciones.",
      "<strong>Análisis de software</strong>, <strong>bases de datos</strong> y programación.",
      "En paralelo, voluntario en <strong>IEEE AESS</strong> (2020 — 2022) en actividades de divulgación para colegios.",
    ],
    tags: ["Redes", "Programación", "Bases de datos", "IEEE AESS"],
    tips: ["al bajar, el radar detecta cada tema", "\"barrido\" cambia la velocidad · \"sintonía\" mueve la aguja", "la antena vibra cuando detecta algo"],
  },
  {
    id: "c3",
    room: "#d5e4d5",
    theme: "light",
    card: { icon: "◉◉", year: "2022", name: "Laboratorio HCI", bg: "#cfe0cf", fg: "#1d3a26" },
    rail: ["2022", "HCI · tesis"],
    kicker: "2022 — 2023 · HCI",
    title: "Luego me interesaron las personas.",
    org: "Grupo de Investigación IDIS",
    dates: "2022 — 2023",
    role: "Investigador de pregrado · tesis en HCI",
    items: [
      "Investigué la <strong>experiencia de usuario en chatbots web</strong>: usabilidad, percepción y calidad de la interacción.",
      "Presentado en <strong>JIHCI 2023</strong>, IX Conferencia Iberoamericana de HCI.",
      "<strong>Petlify</strong>: prototipo de hardware y app móvil, publicado en CEUR Workshop Proceedings.",
    ],
    tags: ["UX", "Usabilidad", "Diseño centrado en el usuario", "Investigación"],
    tips: ["los ojos siguen tu cursor", "mueve los deslizadores: cambia la mirada del usuario", "haz clic en un disquete para abrir la publicación"],
  },
  {
    id: "c4",
    room: "#5a1630",
    theme: "dark",
    card: { icon: "✂", year: "2023", name: "Requerimientos", bg: "#5a1630", fg: "#ffd2c0" },
    rail: ["2023", "Requerimientos"],
    kicker: "2023 → HOY · REQUERIMIENTOS Y DATOS",
    title: "Aprendí a traducir.",
    org: "BPO Labs S.A.S",
    dates: "Mayo 2023 — hoy · Remoto",
    role: "IT Business Analyst · Project Manager",
    items: [
      "Puente entre negocio y desarrollo: convierto necesidades operativas en <strong>historias de usuario</strong>, criterios de aceptación y backlog.",
      "Pipelines en <strong>Python</strong> y <strong>SQL</strong> para automatizar reportes y validaciones.",
      "Validaciones SQL, métricas de QA y entrega ágil con <strong>Scrum y Kanban</strong>.",
    ],
    tags: ["Requerimientos", "Python", "SQL", "QA", "Scrum / Kanban"],
    tips: ["al bajar, la nota entra y la máquina la traduce", "sale el ticket: haz clic en \"✂ arranca aquí\"", "jala la palanca para traducir otro pedido"],
  },
  {
    id: "c5",
    room: "#1d47d6",
    theme: "dark",
    card: { icon: "⇄", year: "2026", name: "Pagos", bg: "#1d47d6", fg: "#ffffff" },
    rail: ["2026", "Pagos · hoy"],
    kicker: "2026 → HOY · NEGOCIO Y PAGOS",
    title: "Hoy trabajo con pagos.",
    org: "Scotiabank · ScotiaTech",
    dates: "Junio 2026 — hoy",
    role: "Business Solutions Associate · IT Business Analyst",
    items: [
      "Analizo <strong>requerimientos de negocio, funcionales y de sistema</strong> para iniciativas de tecnología bancaria.",
      "Sistemas de pago y <strong>mensajería financiera ISO 20022</strong>: flujos, reglas de negocio, estructura de mensajes e integraciones.",
      "Análisis de procesos de punta a punta, dependencias e <strong>impacto</strong> antes de implementar.",
    ],
    tags: ["ISO 20022", "Sistemas de pago", "Mensajería financiera", "Análisis de impacto"],
    tips: ["al bajar, el pago viaja estación por estación", "el tablero muestra su estado (ORDN → ACSC)", "baja la perilla \"validación\" y el pago termina en RJCT"],
  },
];

export const publications = [
  {
    kicker: "JIHCI 2023 · IX Conferencia Iberoamericana de HCI",
    title: "Evaluating User Experience in Web Chatbot Interactions: A Case Study in the Colombian Context",
    body: "Analiza la experiencia de usuario en chatbots web a partir de un caso de estudio en el contexto colombiano. Evalúa la usabilidad, la percepción de los usuarios y la calidad de la interacción.",
  },
  {
    kicker: "CEUR Workshop Proceedings · 2022",
    title: "Petlify: A Prototype of Hardware and Mobile Application to Reduce Nomophobia",
    body: "Diseño y prototipo de una solución de hardware y software para reducir la nomofobia en entornos educativos y laborales, combinando una app móvil con un dispositivo físico.",
  },
];

export const requirements = [
  { id: "REQ-014", who: "supervisor", want: "ver la calidad por agente cada semana", so: "dar feedback a tiempo", criteria: ["datos validados con SQL", "reporte automático (Python)", "listo antes del lunes"] },
  { id: "REQ-015", who: "analista de QA", want: "filtrar evaluaciones por campaña", so: "encontrar patrones más rápido", criteria: ["filtros por fecha y campaña", "exportar a Excel", "permisos por rol"] },
  { id: "REQ-016", who: "coordinador", want: "aprobar disputas en un solo lugar", so: "no perder casos", criteria: ["estado visible para todos", "notificación al agente", "historial de cambios"] },
];
