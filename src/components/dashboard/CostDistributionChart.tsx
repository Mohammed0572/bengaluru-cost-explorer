import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

interface CategoryStat {
  name: string;
  value: number;
}

interface CostDistributionChartProps {
  categoryStats: CategoryStat[];
  totalValue: number;
}

const COLORS = ["#f59e0b", "#d9c8ad", "#a99d8e", "#80776c", "#5f5952", "#c28b3e"];

export const CostDistributionChart = ({ categoryStats, totalValue }: CostDistributionChartProps) => {
  return (
    <div className="flex h-full min-h-[280px] flex-col">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Cost Distribution</h3>
        <p className="text-sm text-muted-foreground">
          Average monthly cost: ₹{totalValue.toLocaleString("en-IN")}
        </p>
      </div>
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryStats}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={0}
            >
              {categoryStats.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                  stroke="hsl(var(--card))"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [`₹${Number(value ?? 0).toLocaleString("en-IN")}`, "Average"]}
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                color: "hsl(var(--foreground))",
              }}
              itemStyle={{ color: "hsl(var(--foreground))" }}
              labelStyle={{ color: "hsl(var(--muted-foreground))" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 text-xs text-muted-foreground">
        {categoryStats.map((entry, index) => (
          <div key={entry.name} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
            <span className="truncate">{entry.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
