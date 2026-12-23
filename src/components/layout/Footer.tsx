import { useLanguage } from "@/lib/i18n-context";
import { Link } from "react-router-dom";

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t bg-card text-sm text-muted-foreground">
      <div className="mx-auto flex w-[90%] max-w-[1260px] flex-wrap items-center justify-between gap-4 py-6 [&_a:hover]:text-primary">
        <p>© {new Date().getFullYear()} {t("costOfLivingInBengaluru")}</p>
        <nav className="flex flex-wrap gap-5" aria-label={t("navigation")}>
          <Link to="/privacy">{t("privacy")}</Link>
          <Link to="/terms">{t("terms")}</Link>
          <Link to="/cookies">{t("cookies")}</Link>
        </nav>
        <a href="https://github.com/Mohammed0572/bengaluru-cost-explorer" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
    </footer>
  );
}
