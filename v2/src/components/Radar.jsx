import { useEffect, useRef } from "react";
import Knob from "./Knob";
import { K, P, onChange } from "../store";
import { getT, useT } from "../i18n";

const BLIPS = [
  { a: 0.6, r: 0.55 },
  { a: 2.3, r: 0.42 },
  { a: 3.6, r: 0.7 },
  { a: 5.0, r: 0.32 },
];

export default function Radar() {
  const r = useT().radar;
  const canvas = useRef(null);
  const ant = useRef(null);
  const log = useRef(null);
  const needle = useRef(null);

  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    const blips = BLIPS.map((b) => ({ ...b, hit: false }));
    let angle = 0;
    let frame = 0;
    const W = 680;
    const c = W / 2;
    const R = W / 2 - 6;
    const draw = () => {
      ctx.clearRect(0, 0, W, W);
      ctx.fillStyle = "#061107";
      ctx.beginPath();
      ctx.arc(c, c, R, 0, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(47,122,77,.5)";
      ctx.lineWidth = 1.5;
      for (let r = R / 4; r <= R; r += R / 4) {
        ctx.beginPath();
        ctx.arc(c, c, r, 0, 7);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(c - R, c);
      ctx.lineTo(c + R, c);
      ctx.moveTo(c, c - R);
      ctx.lineTo(c, c + R);
      ctx.stroke();
      angle = (angle + (0.008 + K.sweep * 0.05)) % (Math.PI * 2);
      for (let k = 0; k < 40; k += 1) {
        const a = angle - k * 0.02;
        ctx.fillStyle = `rgba(93,255,154,${(1 - k / 40) * 0.18})`;
        ctx.beginPath();
        ctx.moveTo(c, c);
        ctx.arc(c, c, R, a - 0.02, a);
        ctx.fill();
      }
      ctx.strokeStyle = "#b4ffd2";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#4dff8f";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.lineTo(c + Math.cos(angle) * R, c + Math.sin(angle) * R);
      ctx.stroke();
      ctx.shadowBlur = 0;
      const visible = Math.ceil((P.c2 || 0) * blips.length + 0.01);
      const names = getT().radar.blips;
      blips.slice(0, visible).forEach((b, bi) => {
        let d = (angle - b.a) % (Math.PI * 2);
        if (d < 0) d += Math.PI * 2;
        const glow = Math.max(0.15, 1 - d / (Math.PI * 1.4)) * (0.5 + K.gain * 0.5);
        if (d < 0.06 && !b.hit) {
          b.hit = true;
          ant.current.classList.remove("buzz");
          void ant.current.offsetWidth;
          ant.current.classList.add("buzz");
          log.current.textContent = `> ${getT().radar.found}: ${names[bi]}`;
        }
        if (d > 0.5) b.hit = false;
        const bx = c + Math.cos(b.a) * b.r * R;
        const by = c + Math.sin(b.a) * b.r * R;
        ctx.fillStyle = `rgba(157,255,194,${glow})`;
        ctx.shadowColor = "#4dff8f";
        ctx.shadowBlur = 16 * glow;
        ctx.beginPath();
        ctx.arc(bx, by, 9, 0, 7);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.font = "600 22px JetBrains Mono, monospace";
        ctx.fillText(names[bi], bx + 16, by + 7);
      });
      needle.current.style.left = `${12 + Math.max(P.c2 || 0, K.tune) * 196}px`;
      frame = requestAnimationFrame(draw);
    };
    draw();
    const off = onChange(() => {});
    return () => {
      cancelAnimationFrame(frame);
      off();
    };
  }, []);

  return (
    <div className="rad">
      <div className="ant" ref={ant} />
      <div className="case beige" />
      <div className="face graph" />
      <p className="lab l plate">EJM-2019 · TELEMATIC RECEIVER</p>
      <canvas ref={canvas} width="680" height="680" />
      <div className="dial">
        <p className="mono">{r.band}</p>
        <div className="sc" />
        <div className="nd" ref={needle} />
        <div className="nums">
          <span>88</span>
          <span>94</span>
          <span>101</span>
          <span>104</span>
          <span>108</span>
        </div>
      </div>
      <div className="rad-knobs">
        <Knob id="gain" label={r.knobs[0]} size={58} light />
        <Knob id="sweep" label={r.knobs[1]} size={58} light />
        <Knob id="tune" label={r.knobs[2]} size={58} light />
      </div>
      <div className="grille" />
      <p className="mono rlog" ref={log} />
      <span className="screw" style={{ left: 6, top: 6 }} />
      <span className="screw" style={{ right: 6, top: 6 }} />
      <span className="screw" style={{ left: 6, bottom: 6 }} />
      <span className="screw" style={{ right: 6, bottom: 6 }} />
    </div>
  );
}
