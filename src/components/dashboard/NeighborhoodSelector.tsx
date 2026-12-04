import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const NEIGHBORHOODS = [
  "All Areas",
  "Indiranagar",
  "Koramangala",
  "Whitefield",
  "HSR Layout",
  "Malleswaram",
  "Jayanagar",
  "MG Road"
];

interface NeighborhoodSelectorProps {
  selectedArea: string;
  onSelectArea: (area: string) => void;
}

export const NeighborhoodSelector = ({ selectedArea, onSelectArea }: NeighborhoodSelectorProps) => {
  return (
    <div className="bg-card border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-5 h-5 text-primary" />
        <h3 className="text-base font-medium">Choose a neighborhood</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {NEIGHBORHOODS.map((area) => (
          <Button
            key={area}
            variant={selectedArea === area ? "default" : "outline"}
            className="rounded-md"
            onClick={() => onSelectArea(area)}
          >
            {area}
          </Button>
        ))}
      </div>
    </div>
  );
};
