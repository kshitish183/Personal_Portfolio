import { Download, Globe2, Menu, Palette, Sun, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { profile } from "../../data/profile";
import { activateLanguage } from "../../i18n";

const navItems = [
  { key: "home", href: "#home" },
  { key: "about", href: "#about" },
  { key: "skills", href: "#skills" },
  { key: "works", href: "#projects" },
  { key: "contact", href: "#contact" }
];

type NavbarProps = {
  isLightComic: boolean;
  onToggleTheme: () => void;
};

function Navbar({ isLightComic, onToggleTheme }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [languageError, setLanguageError] = useState("");
  const { t, i18n } = useTranslation();

  const applyLanguage = useCallback(async (language: "en" | "ja") => {
    setIsTranslating(true);
    setLanguageError("");
    try {
      await activateLanguage(language);
      try {
        window.localStorage.setItem("portfolio.language", language);
      } catch (error) {
        console.warn("Could not save the selected language.", error);
      }
    } catch (error) {
      setLanguageError(
        error instanceof Error ? error.message : "Could not load Japanese translations. Please try again."
      );
    } finally {
      setIsTranslating(false);
    }
  }, []);

  useEffect(() => {
    try {
      if (window.localStorage.getItem("portfolio.language") === "ja") {
        void applyLanguage("ja");
      }
    } catch (error) {
      console.warn("Could not restore the selected language.", error);
    }
  }, [applyLanguage]);

  function toggleLanguage() {
    void applyLanguage(i18n.resolvedLanguage === "ja" ? "en" : "ja");
  }

  return (
    <header className="site-navbar fixed inset-x-0 top-0 z-50 border-b backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">
        <a href="#home" className="brand-mark font-display text-2xl font-black uppercase">
          Kshitish.dev
        </a>

        <div className="hidden items-center gap-7 text-sm font-black uppercase md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-paper/80 transition hover:text-action"
            >
              {t(`nav.${item.key}`)}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a className="comic-button-small" href={profile.resumeUrl} download>
            <Download size={17} />
            {t("nav.resume")}
          </a>
          <button
            aria-label={t("nav.changeLanguage")}
            aria-busy={isTranslating}
            className="comic-button-small"
            disabled={isTranslating}
            onClick={toggleLanguage}
            type="button"
          >
            <Globe2 size={17} />
            {isTranslating
              ? t("nav.translating")
              : i18n.resolvedLanguage === "ja"
                ? "EN"
                : "JP"}
          </button>
          <button
            aria-label={t("nav.changeTheme")}
            className="comic-button-small border-action text-action"
            onClick={onToggleTheme}
            type="button"
          >
            {isLightComic ? <Palette size={17} /> : <Sun size={17} />}
            {isLightComic ? t("nav.comicButton") : t("nav.mangaButton")}
          </button>
        </div>

        <button
          aria-label={t("nav.toggleMenu")}
          className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-paper md:hidden"
          onClick={() => setIsOpen((current) => !current)}
          type="button"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {languageError && (
        <p className="bg-ink px-4 py-2 text-center text-sm text-action" role="alert">
          {languageError}
        </p>
      )}

      {isOpen && (
        <div className="mobile-menu border-t px-4 py-5 md:hidden">
          <div className="grid gap-3">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="border border-white/10 bg-panel px-4 py-3 font-black uppercase text-paper"
                onClick={() => setIsOpen(false)}
              >
                {t(`nav.${item.key}`)}
              </a>
            ))}
            <a
              className="inline-flex items-center gap-2 border border-white/10 bg-panel px-4 py-3 font-black uppercase text-paper"
              href={profile.resumeUrl}
              onClick={() => setIsOpen(false)}
              download
            >
              <Download size={18} />
              {t("nav.resume")}
            </a>
            <button
              className="border border-white/10 bg-panel px-4 py-3 text-left font-black uppercase text-paper"
              disabled={isTranslating}
              aria-busy={isTranslating}
              onClick={toggleLanguage}
              type="button"
            >
              {isTranslating
                ? t("nav.translating")
                : i18n.resolvedLanguage === "ja"
                  ? t("nav.switchToEnglish")
                  : t("nav.switchLanguage")}
            </button>
            <button
              className="border border-white/10 bg-panel px-4 py-3 text-left font-black uppercase text-paper"
              onClick={onToggleTheme}
              type="button"
            >
              {isLightComic ? t("nav.comicButton") : t("nav.mangaButton")}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
