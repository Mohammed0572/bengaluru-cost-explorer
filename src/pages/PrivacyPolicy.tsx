import { useLanguage } from "@/lib/i18n-context";
export default function PrivacyPolicy() {
  const { t } = useLanguage();
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <div>
        <h1 className="text-3xl font-medium tracking-tight mb-2">{t("privacyTitle")}</h1>
        <p className="text-muted-foreground">{t("policyDate")}</p>
      </div>
      
      <div className="space-y-6 text-sm text-foreground/80 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("collected")}</h2>
          <p>
            {t("collectedInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("usage")}</h2>
          <p>
            {t("usageInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("dataSafety")}</h2>
          <p>
            {t("dataSafetyInfo")}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">{t("policyContact")}</h2>
          <p>
            {t("policyContactInfo")}
          </p>
        </section>
      </div>
    </div>
  );
}
