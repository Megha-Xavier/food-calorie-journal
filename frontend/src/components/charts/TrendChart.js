"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function shortDate(dateString) {
  const [, month, day] = dateString.split("-");
  return `${day}/${month}`;
}

export default function TrendChart({ items, dataKey, goal, unit, color }) {
  const data = items.map((item) => ({
    label: shortDate(item.entry_date),
    value: item[dataKey],
  }));

  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" minTickGap={12} />
          <YAxis
            width={48}
            domain={[
              0,
              (dataMax) => Math.ceil(Math.max(dataMax, goal || 0) * 1.1),
            ]}
          />
          <Tooltip formatter={(value) => [`${value} ${unit}`, "Total"]} />
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
          {goal ? (
            <ReferenceLine
              y={goal}
              stroke="#d64545"
              strokeDasharray="6 4"
              label={{
                value: `Goal ${goal}`,
                position: "insideTopRight",
                fill: "#d64545",
                fontSize: 12,
              }}
            />
          ) : null}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
