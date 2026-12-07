import { useEffect, useRef } from "react";
import { reduceMotion } from "../store";

const GLYPH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-.>";

// Split-flap display: each tile spins through random glyphs before settling.
export function setFlap(el, text) {
  if (!el) return;
  while (el.children.length < text.length) {
    const i = document.createElement("i");
    i.textContent = " ";
    el.appendChild(i);
  }
  [...el.children].forEach((tile, index) => {
    const target = text[index] || " ";
    if (tile.textContent === target) return;
    clearInterval(tile._iv);
    if (reduceMotion()) {
      tile.textContent = target;
      return;
    }
    let k = 0;
    const steps = 4 + ((index * 3) % 5);
    tile._iv = setInterval(() => {
      k += 1;
      tile.classList.remove("f");
      void tile.offsetWidth;
      tile.classList.add("f");
      tile.textContent = k >= steps ? target : GLYPH[Math.floor(Math.random() * GLYPH.length)];
      if (k >= steps) clearInterval(tile._iv);
    }, 70);
  });
}

export default function Flap({ text, tone = "", big = false }) {
  const ref = useRef(null);
  useEffect(() => setFlap(ref.current, text), [text]);
  return <span ref={ref} className={`flap ${big ? "big" : ""} ${tone}`} />;
}
