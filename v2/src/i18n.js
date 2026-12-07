import { createContext, useContext } from "react";
import { TEXT } from "./content";

export const LANGS = ["en", "es", "it"];

const pick = () => {
  try {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (LANGS.includes(q)) return q;
    const saved = localStorage.getItem("ejm-lang");
    if (LANGS.includes(saved)) return saved;
  } catch {
    /* storage can be unavailable */
  }
  return "en";
};

// Current language, readable from animation loops that live outside React.
export const lang = { cur: pick() };

export const LangCtx = createContext(lang.cur);
export const useT = () => TEXT[useContext(LangCtx)];
export const getT = () => TEXT[lang.cur];
