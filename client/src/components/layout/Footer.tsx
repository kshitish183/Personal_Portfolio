import { Github, Linkedin, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { profile } from "../../data/profile";

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-white/10 bg-ink px-4 py-8 text-sm text-paper/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 text-center md:flex-row md:items-center md:justify-between md:text-left">
        <p>{profile.name} - {t("hero.role")}</p>
        <div className="flex justify-center gap-3">
          <a aria-label={t("footer.email")} className="footer-link" href={`mailto:${profile.email}`}>
            <Mail size={18} />
          </a>
          <a aria-label={t("footer.github")} className="footer-link" href={profile.githubUrl} rel="noreferrer" target="_blank">
            <Github size={18} />
          </a>
          <a aria-label={t("footer.linkedin")} className="footer-link" href={profile.linkedinUrl} rel="noreferrer" target="_blank">
            <Linkedin size={18} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
