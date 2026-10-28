import i18n, { changeLanguage } from "i18next";
import { initReactI18next } from "react-i18next";
import { projects } from "./data/projects";
import { skills } from "./data/skills";

type TranslationValue = string | TranslationValue[] | { [key: string]: TranslationValue };

type ProjectTranslation = {
  badge: string;
  title: string;
  description: string;
  problem: string;
  role: string;
  impact: string;
  features: string[];
};

const projectTranslations = projects.reduce<Record<string, ProjectTranslation>>((translations, project) => {
  translations[project.key] = {
    badge: project.badge,
    title: project.title,
    description: project.description,
    problem: project.problem,
    role: project.role,
    impact: project.impact,
    features: project.features
  };
  return translations;
}, {});

const skillTranslations = skills.reduce<Record<string, { category: string; outcome: string }>>(
  (translations, group) => {
    translations[group.key] = { category: group.category, outcome: group.outcome };
    return translations;
  },
  {}
);

const englishTranslation = {
  metadata: {
    title: "Kshitish Kumar Panda | Full-Stack Developer Portfolio",
    description:
      "Kshitish Kumar Panda is a full-stack developer building React, TypeScript, Tailwind CSS, Node.js, and deployment-ready web applications."
  },
  nav: {
    switchLanguage: "Switch to Japanese",
    switchToEnglish: "Switch to English",
    translating: "Translating...",
    translationError: "Could not load Japanese translations. Please try again.",
    resume: "Resume",
    home: "Home",
    about: "About",
    skills: "Skills",
    works: "Works",
    contact: "Contact",
    changeLanguage: "Change language",
    changeTheme: "Change color theme",
    toggleMenu: "Toggle menu",
    mangaButton: "Manga",
    comicButton: "Comic"
  },
  hero: {
    label: "Open to frontend and full-stack roles",
    title: "Portfolio",
    name: "Kshitish Kumar Panda",
    role: "Full-Stack Developer & UI Architect",
    cards: {
      frontend: "Frontend",
      backend: "Backend",
      devops: "DevOps"
    },
    cta: "View Case Studies",
    resume: "Download Resume",
    scrollToAbout: "Scroll to about section"
  },
  about: {
    title: "About",
    intro:
      "I build expressive, responsive web experiences with React, TypeScript, Tailwind CSS, Node.js, and clean API architecture. This portfolio is designed to feel bold and memorable while still making projects, skills, and contact details easy to scan.",
    detail:
      "My focus is the space where strong frontend craft meets practical backend systems: polished interfaces, reliable APIs, and deployment flows that make the whole product feel complete.",
    highlights: ["React UI", "Typed Components", "Node APIs", "Deployment Flow"],
    lookingFor:
      "Currently looking for frontend, full-stack, and internship opportunities where I can contribute to polished user-facing products."
  },
  sections: {
    chapter: "Chapter",
    skills: "Skills",
    works: "Works",
    contact: "Contact"
  },
  skills: {
    capabilities: {
      responsiveApps: "Responsive React apps",
      apiIntegrations: "REST API integrations",
      deploymentBuilds: "Deployment-ready builds"
    },
    groups: skillTranslations
  },
  projects: {
    all: "All",
    categories: {
      frontend: "Frontend",
      fullStack: "Full Stack",
      uiSystem: "UI System",
      devOps: "DevOps"
    },
    labels: {
      problem: "Problem",
      role: "Role",
      impact: "Impact",
      live: "Live",
      code: "Code",
      preview: "Project interface preview"
    },
    items: projectTranslations
  },
  contact: {
    eyebrow: "Open to work",
    title: "Let us build something sharp.",
    description:
      "Send a message about a role, internship, freelance project, collaboration, or feedback on this portfolio.",
    fields: {
      name: "Name",
      email: "Email",
      subject: "Subject",
      message: "Message"
    },
    send: "Send Message",
    sending: "Sending...",
    success: "Message sent successfully.",
    error: "Could not send message yet. You can still reach me by email."
  },
  footer: {
    email: "Email Kshitish",
    github: "GitHub profile",
    linkedin: "LinkedIn profile"
  }
};

const CACHE_KEY = "portfolio.ja-translations.v1";
const MAX_BATCH_TEXTS = 100;
const MAX_BATCH_CHARACTERS = 18000;
let japaneseTranslationRequest: Promise<TranslationValue> | null = null;

function isSameTranslationShape(source: TranslationValue, translated: unknown): translated is TranslationValue {
  if (typeof source === "string") {
    return typeof translated === "string";
  }

  if (Array.isArray(source)) {
    return (
      Array.isArray(translated) &&
      source.length === translated.length &&
      source.every((value, index) => isSameTranslationShape(value, translated[index]))
    );
  }

  if (typeof translated !== "object" || translated === null || Array.isArray(translated)) {
    return false;
  }

  const sourceKeys = Object.keys(source);
  const translatedKeys = Object.keys(translated);
  return (
    sourceKeys.length === translatedKeys.length &&
    sourceKeys.every((key) => isSameTranslationShape(source[key], (translated as Record<string, unknown>)[key]))
  );
}

function getCachedTranslation(): TranslationValue | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const cached = window.localStorage.getItem(CACHE_KEY);
    if (!cached) {
      return null;
    }

    const parsed: unknown = JSON.parse(cached);
    if (isSameTranslationShape(englishTranslation, parsed)) {
      return parsed;
    }

    window.localStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.warn("Could not read the cached Japanese translations.", error);
  }

  return null;
}

function saveCachedTranslation(translations: TranslationValue) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(translations));
  } catch (error) {
    console.warn("Could not cache the Japanese translations.", error);
  }
}

function collectStrings(value: TranslationValue): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.reduce<string[]>((strings, item) => strings.concat(collectStrings(item)), []);
  }
  return Object.keys(value).reduce<string[]>(
    (strings, key) => strings.concat(collectStrings(value[key])),
    []
  );
}

function replaceStrings(value: TranslationValue, translations: string[]): TranslationValue {
  let index = 0;

  function replace(valueToReplace: TranslationValue): TranslationValue {
    if (typeof valueToReplace === "string") {
      const translated = translations[index];
      index += 1;
      return translated;
    }
    if (Array.isArray(valueToReplace)) {
      return valueToReplace.map(replace);
    }
    return Object.keys(valueToReplace).reduce<Record<string, TranslationValue>>((result, key) => {
      result[key] = replace(valueToReplace[key]);
      return result;
    }, {});
  }

  return replace(value);
}

async function requestTranslations(texts: string[]): Promise<string[]> {
  const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:5000";
  const response = await fetch(`${apiUrl}/api/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targetLanguage: "ja", texts })
  });
  const result = (await response.json()) as { message?: string; translations?: unknown };

  if (!response.ok) {
    throw new Error(result.message || `Translation request failed (${response.status}).`);
  }
  if (
    !Array.isArray(result.translations) ||
    result.translations.length !== texts.length ||
    !result.translations.every((translation) => typeof translation === "string")
  ) {
    throw new Error("The translation service returned an invalid response.");
  }

  return result.translations;
}

async function translateEnglishCatalog(): Promise<TranslationValue> {
  const sourceStrings = collectStrings(englishTranslation);
  const translatedStrings: string[] = [];
  let batch: string[] = [];
  let batchCharacters = 0;

  async function flushBatch() {
    if (batch.length > 0) {
      translatedStrings.push(...(await requestTranslations(batch)));
      batch = [];
      batchCharacters = 0;
    }
  }

  for (const text of sourceStrings) {
    if (text.length > MAX_BATCH_CHARACTERS) {
      throw new Error("A translation entry exceeds the supported size.");
    }
    if (batch.length >= MAX_BATCH_TEXTS || batchCharacters + text.length > MAX_BATCH_CHARACTERS) {
      await flushBatch();
    }
    batch.push(text);
    batchCharacters += text.length;
  }
  await flushBatch();

  if (translatedStrings.length !== sourceStrings.length) {
    throw new Error("The translation service returned an incomplete translation.");
  }

  return replaceStrings(englishTranslation, translatedStrings);
}

export async function activateLanguage(language: "en" | "ja") {
  if (language === "en") {
    await changeLanguage(language);
    return;
  }

  const cachedTranslations = getCachedTranslation();
  let translations = cachedTranslations;
  if (!translations) {
    let translationRequest = japaneseTranslationRequest;
    if (!translationRequest) {
      translationRequest = translateEnglishCatalog()
        .then((result) => {
          saveCachedTranslation(result);
          return result;
        })
        .finally(() => {
          japaneseTranslationRequest = null;
        });
      japaneseTranslationRequest = translationRequest;
    }
    translations = await translationRequest;
  }
  i18n.store.data.ja = {
    ...(i18n.store.data.ja || {}),
    translation: translations
  };
  await changeLanguage(language);
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: englishTranslation } },
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false
  }
});

export default i18n;
