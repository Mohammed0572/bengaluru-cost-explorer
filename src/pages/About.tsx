import { useLanguage } from "@/lib/i18n-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const focusAreas = [
  { label: "Housing", description: "Rent, deposits, PG stays, and shared homes across major neighborhoods." },
  { label: "Food", description: "Everyday meals, cafes, restaurants, groceries, and local staples." },
  { label: "Transportation", description: "Metro passes, autos, fuel, commute patterns, and ride costs." },
  { label: "Utilities", description: "Internet, power, water, mobile plans, and other recurring essentials." },
];

export default function About() {
  const { t, label } = useLanguage();
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <section>
        <div className="max-w-3xl space-y-2">
          <p className="text-sm font-medium text-primary">{t("costOfLivingInBengaluru")}</p>
          <h1 className="text-3xl font-medium tracking-tight">
            {t("aboutProject")}
          </h1>
          <p className="leading-7 text-muted-foreground">
            {t("aboutIntro")}
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              {t("builtBy")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            {t("students")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              {t("crowdPrices")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            {t("crowdHint")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              {t("localChoices")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            {t("localHint")}
          </CardContent>
        </Card>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <div className="mb-6 max-w-2xl">
          <h2 className="text-2xl font-medium tracking-tight">{t("tracked")}</h2>
          <p className="mt-2 text-muted-foreground">
            {t("trackedHint")}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {focusAreas.map((area) => (
            <div key={area.label} className="rounded-md border bg-background p-4">
              <h3 className="font-medium">{label(area.label)}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{label(area.description)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <div className="mb-4 max-w-2xl">
          <h2 className="text-2xl font-medium tracking-tight">{t("dataCredits")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("sourceHint")}
          </p>
        </div>
        <ul className="divide-y text-sm">
          <li className="py-3">
            <span className="font-medium">{t("source")} </span>
            <a className="underline underline-offset-4 hover:text-primary" href="https://rentwise.devshipit.com" target="_blank" rel="noreferrer">
              RentWise Bangalore Rent Index (rentwise.devshipit.com)
            </a>
            <span className="text-muted-foreground"> {t("rentCredits")}</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset" target="_blank" rel="noreferrer">
              Zomato Bangalore Dataset by absin7
            </a>
            <span className="text-muted-foreground"> {t("foodCredits")}</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://www.kaggle.com/datasets/rohan2662/99acres-bengaluru-dataset" target="_blank" rel="noreferrer">
              99acres Bengaluru Dataset by rohan2662
            </a>
            <span className="text-muted-foreground"> {t("saleCredits")}</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://www.kaggle.com/datasets/sydsxdiq/house-prices-bangalore2025" target="_blank" rel="noreferrer">
              House Prices Bangalore 2025 by sydsxdiq
            </a>
            <span className="text-muted-foreground"> {t("homesCredits")}</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://github.com/datameet/Municipal_Spatial_Data/tree/master/Bangalore" target="_blank" rel="noreferrer">
              Data&#123;Meet&#125; BBMP Ward Boundaries (2022, KSRSAC)
            </a>
            <span className="text-muted-foreground"> {t("wardCredits")}</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://github.com/geohacker/namma-metro" target="_blank" rel="noreferrer">
              Namma Metro Lines &amp; Stations (geohacker/namma-metro)
            </a>
            <span className="text-muted-foreground"> {t("transitCredits")}</span>
          </li>
          <li className="py-3">
            <span className="font-medium">{t("community")}</span>
            <span className="text-muted-foreground"> {t("userCredits")}</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
