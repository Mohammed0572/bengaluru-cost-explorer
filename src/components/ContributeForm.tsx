import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { NEIGHBORHOOD_COORDINATES, normalizeArea } from "@/lib/areas";

type CostItemInsert = {
  category: string;
  item: string;
  min_price: number;
  max_price: number;
  avg_price: number;
  unit: string;
  area: string;
  source?: string;
  price_type?: string;
};

const KNOWN_AREAS = Object.keys(NEIGHBORHOOD_COORDINATES).sort((a, b) => a.localeCompare(b));

export const ContributeForm = ({
  onDataAdded,
  defaultArea = "",
}: {
  onDataAdded: () => void;
  defaultArea?: string;
}) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    category: "",
    item: "",
    price: "",
    area: null as string | null,
    unit: "",
  });
  const areaValue = formData.area ?? defaultArea;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category || !formData.item.trim() || !formData.price || !formData.unit.trim()) {
      toast({
        title: "Missing fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (!isSupabaseConfigured) {
      toast({
        title: "Supabase is not configured",
        description: "Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable submissions.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    const priceVal = Number(formData.price);
    const normalizedArea = areaValue.trim() ? normalizeArea(areaValue) : "All Areas";

    try {
      const payload: CostItemInsert = {
        category: formData.category,
        item: formData.item.trim(),
        min_price: priceVal,
        max_price: priceVal,
        avg_price: priceVal,
        unit: formData.unit.trim(),
        area: normalizedArea,
        source: "crowdsourced",
        price_type: "crowdsourced",
      };

      const firstAttempt = await supabase.from("cost_items").insert(payload);
      const { error } = firstAttempt.error?.message.includes("price_type")
        ? await supabase.from("cost_items").insert({
            category: payload.category,
            item: payload.item,
            min_price: payload.min_price,
            max_price: payload.max_price,
            avg_price: payload.avg_price,
            unit: payload.unit,
            area: payload.area,
            source: payload.source,
          })
        : firstAttempt;

      if (error) throw error;

      toast({
        title: "Price added",
        description: "Your contribution has been saved",
      });
      setFormData({
        category: "",
        item: "",
        price: "",
        area: null,
        unit: "",
      });
      onDataAdded();
    } catch (error: unknown) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Failed to submit data.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="cost-category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(v) =>
              setFormData({ ...formData, category: v })
            }>
            <SelectTrigger id="cost-category">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Housing">Housing</SelectItem>
              <SelectItem value="Food">Food</SelectItem>
              <SelectItem value="Transportation">Transportation</SelectItem>
              <SelectItem value="Utilities">Utilities</SelectItem>
              <SelectItem value="Entertainment">Entertainment</SelectItem>
              <SelectItem value="Fitness & Lifestyle">Fitness &amp; Lifestyle</SelectItem>
              <SelectItem value="Healthcare">Healthcare</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="cost-neighborhood">Neighborhood</Label>
          <Input
            id="cost-neighborhood"
            list="bengaluru-neighborhood-options"
            placeholder="Indiranagar"
            value={areaValue}
            onChange={(e) =>
              setFormData({ ...formData, area: e.target.value })
            }
          />
          <datalist id="bengaluru-neighborhood-options">
            {KNOWN_AREAS.map((area) => (
              <option key={area} value={area} />
            ))}
          </datalist>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <Label htmlFor="cost-item">Item name</Label>
        <Input id="cost-item" required
          placeholder="Filter coffee"
          value={formData.item}
          onChange={(e) =>
            setFormData({ ...formData, item: e.target.value })
          }
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="cost-price">Price (₹)</Label>
          <Input id="cost-price" required
            type="number"
            placeholder="0"
            value={formData.price}
            onChange={(e) =>
              setFormData({ ...formData, price: e.target.value })
            }
            min="0"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor="cost-unit">Unit</Label>
          <Input id="cost-unit" required
            placeholder="Cup or month"
            value={formData.unit}
            onChange={(e) =>
              setFormData({ ...formData, unit: e.target.value })
            }
          />
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        Submit price
      </Button>
    </form>
  );
};
export default ContributeForm;
