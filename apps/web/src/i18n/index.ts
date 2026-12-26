import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import type { EventStyle, EventType, EventVisibility } from "@calendary/shared";
import en from "./locales/en.json";
import es from "./locales/es.json";

export const SUPPORTED_LANGUAGES = ["es", "en"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

interface OptionCopy {
  label: string;
  description: string;
}

interface EventTypeCopy {
  label: string;
  wallTitle: string;
  titlePlaceholder: string;
}

// Compile-time checks: a new option without its copy in every locale is an error.
[es.eventTypes, en.eventTypes] satisfies Record<EventType, EventTypeCopy>[];
[es.styles, en.styles] satisfies Record<EventStyle, OptionCopy>[];
[es.visibility, en.visibility] satisfies Record<EventVisibility, OptionCopy>[];

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      es: { translation: es },
      en: { translation: en },
    },
    fallbackLng: "es",
    supportedLngs: [...SUPPORTED_LANGUAGES],
    interpolation: { escapeValue: false },
    showSupportNotice: false,
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
    },
  });

const syncHtmlLang = (language: string) => {
  document.documentElement.lang = language;
};

syncHtmlLang(i18n.resolvedLanguage ?? "es");
i18n.on("languageChanged", syncHtmlLang);

export default i18n;
