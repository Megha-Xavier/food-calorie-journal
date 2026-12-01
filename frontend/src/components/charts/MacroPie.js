"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const MACROS = [
  { key: "protein", name: "Protein", color: "#2f9e6f" },
  { key: "carbs", name: "Carbs", color: "#e8a317" },
  { key: "fats", name: "Fats", color: "#d64545" },
];

export default function MacroPie({ macros }) {
  if (!macros || macros.total_macro_calories <= 0) {
    return <p className="muted">Ee range-il data illa.</p>;
  }

  const data = MACROS.map((macro) => ({
    name: macro.name,
    color: macro.color,
    value: macros[macro.key].percent,
    grams: macros[macro.key].grams,
  }));

  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
            label={({ value }) => `${value}%`}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name, item) => [
              `${value}% (${item.payload.grams} g)`,
              name,
            ]}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
