import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const focusAreas = [
  { label: "Housing", description: "Rent, deposits, PG stays, and shared homes across major neighborhoods." },
  { label: "Food", description: "Everyday meals, cafes, restaurants, groceries, and local staples." },
  { label: "Transportation", description: "Metro passes, autos, fuel, commute patterns, and ride costs." },
  { label: "Utilities", description: "Internet, power, water, mobile plans, and other recurring essentials." },
];

const About = () => {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <section>
        <div className="max-w-3xl space-y-2">
          <p className="text-sm font-medium text-primary">Cost of Living in Bengaluru</p>
          <h1 className="text-3xl font-medium tracking-tight">
            About the project
          </h1>
          <p className="leading-7 text-muted-foreground">
            Cost of Living in Bengaluru is a student-built guide for understanding everyday living expenses across the city. It brings together neighborhood-level cost data so residents, newcomers, and businesses can compare options with more confidence.
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              Built by students
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            The project was created by Computer Science and Business Systems students from KS School of Engineering and Management.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              Crowdsourced prices
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Contributions help keep prices practical and current, from rent and food to transport and utilities.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              Local decisions
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-6 text-muted-foreground">
            Compare the price of a meal or a metro pass before you plan a monthly budget.
          </CardContent>
        </Card>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <div className="mb-6 max-w-2xl">
          <h2 className="text-2xl font-medium tracking-tight">What we track</h2>
          <p className="mt-2 text-muted-foreground">
            The platform focuses on common cost categories that affect day-to-day life in Bengaluru.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {focusAreas.map((area) => (
            <div key={area.label} className="rounded-md border bg-background p-4">
              <h3 className="font-medium">{area.label}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{area.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <div className="mb-4 max-w-2xl">
          <h2 className="text-2xl font-medium tracking-tight">Data sources &amp; attribution</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Neighborhood figures combine open-license snapshots with community-submitted prices. Asking rents and historical listing snapshots may differ from negotiated leases or live quotes.
          </p>
        </div>
        <ul className="divide-y text-sm">
          <li className="py-3">
            <span className="font-medium">Source: </span>
            <a className="underline underline-offset-4 hover:text-primary" href="https://rentwise.devshipit.com" target="_blank" rel="noreferrer">
              RentWise Bangalore Rent Index (rentwise.devshipit.com)
            </a>
            <span className="text-muted-foreground"> · CC BY 4.0 · Median, p25, and p75 asking rents with active listing counts</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://www.kaggle.com/datasets/absin7/zomato-bangalore-dataset" target="_blank" rel="noreferrer">
              Zomato Bangalore Dataset by absin7
            </a>
            <span className="text-muted-foreground"> · CC0 · Restaurant ratings, cuisines, and cost for two</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://www.kaggle.com/datasets/rohan2662/99acres-bengaluru-dataset" target="_blank" rel="noreferrer">
              99acres Bengaluru Dataset by rohan2662
            </a>
            <span className="text-muted-foreground"> · GPL-2.0 · Residential property asking prices</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://www.kaggle.com/datasets/sydsxdiq/house-prices-bangalore2025" target="_blank" rel="noreferrer">
              House Prices Bangalore 2025 by sydsxdiq
            </a>
            <span className="text-muted-foreground"> · CC BY-SA 4.0 · Residential property listings</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://github.com/datameet/Municipal_Spatial_Data/tree/master/Bangalore" target="_blank" rel="noreferrer">
              Data&#123;Meet&#125; BBMP Ward Boundaries (2022, KSRSAC)
            </a>
            <span className="text-muted-foreground"> · CC BY-SA 2.5 India · 243 simplified Bengaluru ward polygons for map overlays</span>
          </li>
          <li className="py-3">
            <a className="underline underline-offset-4 hover:text-primary" href="https://github.com/geohacker/namma-metro" target="_blank" rel="noreferrer">
              Namma Metro Lines &amp; Stations (geohacker/namma-metro)
            </a>
            <span className="text-muted-foreground"> · MIT License · BMRCL corridor and station coordinates (includes planned/under-construction corridors)</span>
          </li>
          <li className="py-3">
            <span className="font-medium">Community contributions</span>
            <span className="text-muted-foreground"> · Anonymous user-submitted everyday prices via the dashboard form</span>
          </li>
        </ul>
      </section>
    </div>
  );
};

export default About;
