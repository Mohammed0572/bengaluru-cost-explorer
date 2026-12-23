import { useLanguage } from "@/lib/i18n-context";
export default function TermsAndConditions() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <div>
        <h1 className="text-3xl font-medium tracking-tight mb-2">{t("termsTitle")}</h1>
        <p className="text-muted-foreground">{t("policyDate")}</p>
      </div>
      
      <div className="space-y-6 text-sm text-foreground/80 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("acceptance")}</h2>
          <p>
            {t("acceptanceInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("userPrices")}</h2>
          <p>
            {t("userPricesInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("freeUse")}</h2>
          <p>
            {t("freeUseInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("liability")}</h2>
          <p>
            {t("liabilityInfo")}
          </p>
        </section>
      </div>
    </div>
  );
}
