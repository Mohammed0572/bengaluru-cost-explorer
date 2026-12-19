import { useQuery } from "@tanstack/react-query";
import { fetchCostData, type CostItem } from "@/lib/mock-data";

const empty: CostItem[] = [];

export function useCostData() {
  const { data, isPending, refetch } = useQuery({
    queryKey: ["cost-items"],
    queryFn: fetchCostData,
  });
  return { items: data?.items ?? empty, sample: data?.sample, loading: isPending, refetch };
}
