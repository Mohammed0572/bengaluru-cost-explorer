import { useLanguage } from "@/lib/i18n-context";
export default function CookiePolicy() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <div>
        <h1 className="text-3xl font-medium tracking-tight mb-2">{t("cookieTitle")}</h1>
        <p className="text-muted-foreground">{t("policyDate")}</p>
      </div>
      
      <div className="space-y-6 text-sm text-foreground/80 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("whatCookies")}</h2>
          <p>
            {t("whatCookiesInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("useCookies")}</h2>
          <p>
            {t("useCookiesInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("manageCookies")}</h2>
          <p>
            {t("manageCookiesInfo")}
          </p>
        </section>
      </div>
    </div>
  );
}
