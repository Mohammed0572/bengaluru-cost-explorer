import { MapPin } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface NeighborhoodSelectorProps {
  areas: string[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
}

export const NeighborhoodSelector = ({ areas, selectedArea, onSelectArea }: NeighborhoodSelectorProps) => (
  <Select value={selectedArea} onValueChange={onSelectArea}>
    <SelectTrigger aria-label="Neighborhood" className="justify-start gap-2 bg-card sm:w-56 [&>span]:mr-auto">
      <MapPin className="size-4 shrink-0 text-muted-foreground" />
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="All Areas">All neighborhoods</SelectItem>
      {areas.map(area => <SelectItem key={area} value={area}>{area}</SelectItem>)}
    </SelectContent>
  </Select>
);
