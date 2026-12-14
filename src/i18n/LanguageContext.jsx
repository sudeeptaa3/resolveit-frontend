import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "./translations";
import { staffTranslations } from "./staffTranslations";
import { contentTa } from "./contentTranslations";

const LanguageContext = createContext(null);

const merged = {
  en: { ...translations.en, ...staffTranslations.en },
  ta: { ...translations.ta, ...staffTranslations.ta },
};

const STAGE_NAMES = ["Received", "Assigned", "In Progress", "Fixed", "Verified"];

const readLang = () => {
  try {
    return localStorage.getItem("lang") === "ta" ? "ta" : "en";
  } catch {
    return "en";
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(readLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("lang", lang);
    } catch {
      // storage blocked: the language just won't be remembered
    }
  }, [lang]);

  const dict = merged[lang];
  const fill = (text, vars) =>
    vars ? text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? "")) : text;

  // Translate a key. Falls back to English, then to the key itself.
  const t = (key, vars) => fill(dict[key] ?? merged.en[key] ?? key, vars);

  // Translate a stored value (category, department, priority...). Unknown values stay as they are.
  const tv = (prefix, value) => dict[prefix + value] ?? value;

  // Translate complaint content (titles, locations, names). Text typed by users stays as typed.
  const tc = (text) => (lang === "ta" && text ? contentTa[text] ?? text : text);

  // Translate a timeline note that was saved in English. Notes typed by officers stay as typed.
  const tn = (note) => {
    if (lang === "en" || !note) return note;
    const exact = dict["note:" + note];
    if (exact) return exact;

    let m = note.match(/^Assigned to (.+)$/);
    if (m) return t("n_assigned", { d: tv("dept_", m[1]) });

    m = note.match(/^Another citizen reported the same issue \((\d+) reports\)$/);
    if (m) return t("n_another", { n: m[1] });

    m = note.match(/^Status changed to (.+)$/);
    if (m) {
      const i = STAGE_NAMES.indexOf(m[1]);
      return t("n_status", { s: i >= 0 ? t("stage_" + i) : m[1] });
    }

    m = note.match(/^Reassigned to (.+?)\. (.*)$/);
    if (m) return t("n_reassigned", { d: tv("dept_", m[1]), rest: tn(m[2]) });

    m = note.match(/^SLA missed\. Escalated to (.+)\. New deadline: 12 hours$/);
    if (m) return t("n_escalated", { l: t("lvl_" + m[1]) });

    return note;
  };

  const locale = lang === "ta" ? "ta-IN" : undefined;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, tv, tc, tn, locale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("LanguageProvider is missing in main.jsx");
  return ctx;
};