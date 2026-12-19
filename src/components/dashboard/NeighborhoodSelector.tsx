import { MapPin } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n-context";

interface NeighborhoodSelectorProps {
  areas: string[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
}

export const NeighborhoodSelector = ({ areas, selectedArea, onSelectArea }: NeighborhoodSelectorProps) => {
  const { t } = useLanguage();
  return (
    <Select value={selectedArea} onValueChange={onSelectArea}>
      <SelectTrigger aria-label="Neighborhood" className="justify-start gap-2 bg-card sm:w-56 [&>span]:mr-auto">
        <MapPin className="size-4 shrink-0 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="All Areas">{t("allAreas")}</SelectItem>
        {areas.map(area => <SelectItem key={area} value={area}>{area}</SelectItem>)}
      </SelectContent>
    </Select>
  );
};
