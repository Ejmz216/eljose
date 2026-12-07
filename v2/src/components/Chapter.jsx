import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { P } from "../store";
import TagIcon from "./TagIcon";

gsap.registerPlugin(ScrollTrigger);

// One career chapter: the instrument on the left, the CV card on the right.
// The panel is pinned while you scroll; progress (0..1) goes to the shared store.
export default function Chapter({ data, stageW, stageH, length = 160, children }) {
  const section = useRef(null);
  const panel = useRef(null);
  const wrap = useRef(null);
  const stage = useRef(null);
  const card = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: `+=${length}%`,
        pin: panel.current,
        scrub: true,
        onUpdate: (self) => {
          P[data.id] = self.progress;
        },
      });
      gsap.from(card.current, {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: section.current, start: "top 60%" },
      });
    }, section);
    return () => ctx.revert();
  }, [data.id, length]);

  // Scale the instrument to fit its column.
  useEffect(() => {
    const fit = () => {
      const box = wrap.current.getBoundingClientRect();
      const s = Math.min(box.width / stageW, (box.height - 20) / stageH, 1.15);
      stage.current.style.transform = `scale(${s})`;
      stage.current.style.margin = `${(stageH * s - stageH) / 2}px ${(stageW * s - stageW) / 2}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [stageW, stageH]);

  return (
    <section className="chap" id={data.id} ref={section} data-room={data.room} data-theme={data.theme}>
      <div className="panel" ref={panel}>
        <div className="stagewrap" ref={wrap}>
          <div className="stage" ref={stage} style={{ width: stageW, height: stageH }}>
            {children}
          </div>
        </div>
        <div className="cv" ref={card}>
          <p className="k">{data.kicker}</p>
          <h2>{data.title}</h2>
          <div className="org">
            <b>
              {data.logo && <img className={`org-logo ${data.logoStyle || ""}`} src={`${import.meta.env.BASE_URL}${data.logo}`} alt="" />}
              {data.org}
            </b>
            <span>{data.dates}</span>
          </div>
          <p className="role">{data.role}</p>
          <ul>
            {data.items.map((item) => (
              <li key={item} dangerouslySetInnerHTML={{ __html: item }} />
            ))}
          </ul>
          <div className="tags">
            {data.tags.map((t) => (
              <span key={t}>
                <TagIcon tag={t} />
                {t}
              </span>
            ))}
          </div>
          <div className="ix">
            {data.tips.map((tip, i) => (
              <div key={tip}>
                <b>{"①②③"[i]}</b> {tip}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
