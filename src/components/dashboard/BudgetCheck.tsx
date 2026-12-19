import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calculator, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { formatInr } from "@/lib/prices";
import { quickBudget, type Guide } from "@/lib/neighbourhoods";
import { useLanguage } from "@/lib/i18n-context";
import { Input } from "@/components/ui/input";

export function BudgetCheck({ guides, initial, sample }: { guides: Guide[]; initial?: Guide; sample?: boolean }) {
  const { t, lang } = useLanguage();
  const [name, setName] = useState(initial?.name ?? "");
  const [limit, setLimit] = useState("35000");
  const [expenses, setExpenses] = useState("10500");
  const guide = guides.find(g => g.name === name) ?? guides.find(g => g.one) ?? guides[0];
  const rent = guide.one ?? guide.two;
  const housing = guide.one || !guide.two ? "1BHK" : "2BHK";
  const result = quickBudget(limit, expenses, rent?.rentMedian);
  const detailed = new URLSearchParams({ area: guide.name, housing: housing + " Rent" });
  const kn = lang === "kn";

  return (
    <Dialog.Root>
      <Dialog.Trigger className="flex min-h-12 items-center justify-center gap-3 rounded-lg bg-saffron px-4 py-3 font-semibold text-stone-900 transition-colors hover:bg-amber-500">
        <Calculator size={19} />{t("checkBudget")}<ArrowRight size={19} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 grid max-h-[90dvh] w-[92%] max-w-md -translate-1/2 gap-4 overflow-auto rounded-2xl border bg-card p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-2xl">{t("checkBudget")}</Dialog.Title>
            <Dialog.Close aria-label={kn ? "ಮುಚ್ಚಿ" : "Close"} className="p-2"><X size={19} /></Dialog.Close>
          </div>
          <Dialog.Description className="text-sm text-muted-foreground">
            {kn ? "ಮಾಸಿಕ ಬಾಡಿಗೆ ಮತ್ತು ಇತರ ಖರ್ಚುಗಳು. ಠೇವಣಿ ಸೇರಿಲ್ಲ." : "Monthly rent plus your other expenses. Deposits excluded."}
            {sample && t("sampleSuffix")}
          </Dialog.Description>
          <label className="grid gap-1.5">{t("navHome")}
            <select value={guide.name} onChange={event => setName(event.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3">
              {guides.map(g => <option key={g.name}>{g.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5">{t("monthlyLimit")} (₹)
            <Input type="number" min={1} value={limit} onChange={event => setLimit(event.target.value)} />
          </label>
          <label className="grid gap-1.5">{t("expenses")} (₹)
            <Input type="number" min={0} value={expenses} onChange={event => setExpenses(event.target.value)} />
          </label>
          <div aria-live="polite" className="rounded-xl bg-muted p-4">
            {!rent ? t("noRent") : !result ? (kn ? "ಸರಿಯಾದ ಮೊತ್ತವನ್ನು ನಮೂದಿಸಿ" : "Enter a positive limit and non-negative expenses.") : (
              <>
                <p className="text-sm text-muted-foreground">{housing} {t("rent")} · {formatInr(rent.rentMedian)}{rent.thinSample && " · " + t("rentSample")}</p>
                <p className="my-1 font-display text-2xl">{formatInr(result.total)} / {t("month")}</p>
                <p>{formatInr(Math.abs(result.remaining))} {result.remaining < 0 ? t("overBudget") : t("remaining")}</p>
              </>
            )}
          </div>
          <Link className="flex items-center justify-center gap-2 font-semibold text-primary" to={guide.categories.length ? "/lifestyle?" + detailed : "/lifestyle"}>
            {t("fullBudget")} <ArrowRight size={17} />
          </Link>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
