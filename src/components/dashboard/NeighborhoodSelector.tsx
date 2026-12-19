import { MapPin } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n-context";

interface NeighborhoodSelectorProps {
  areas: string[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
  headline?: boolean;
}

export const NeighborhoodSelector = ({ areas, selectedArea, onSelectArea, headline }: NeighborhoodSelectorProps) => {
  const { t } = useLanguage();
  return (
    <Select value={selectedArea} onValueChange={onSelectArea}>
      <SelectTrigger aria-label={t("navHome")} className={headline
        ? "h-auto w-fit max-w-full gap-2 rounded-none border-0 border-b-[3px] border-saffron bg-transparent p-0 pb-1 text-[length:inherit] leading-tight tracking-inherit [&>span]:line-clamp-none [&>span]:[overflow-wrap:anywhere] [&>svg]:size-[0.65em] [&>svg]:shrink-0 [&>svg]:text-primary [&>svg]:opacity-100"
        : "justify-start gap-2 bg-card sm:w-56 [&>span]:mr-auto"}>
        {!headline && <MapPin className="size-4 shrink-0 text-muted-foreground" />}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="All Areas">{t("allAreas")}</SelectItem>
        {areas.map(area => <SelectItem key={area} value={area}>{area}</SelectItem>)}
      </SelectContent>
    </Select>
  );
};
