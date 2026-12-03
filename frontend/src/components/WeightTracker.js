"use client";
import { useCallback, useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import {
  getWeights,
  saveWeight,
  deleteWeight,
} from "@/services/trackerService";
import { localDate } from "@/lib/dateUtils";

export default function WeightTracker() {
  const [data, setData] = useState({ entries: [], summary: null });
  const [date, setDate] = useState(localDate());
  const [kg, setKg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await getWeights(90));
    } catch (e) {
      setErr(e.message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await saveWeight(date, Number(kg));
      setKg("");
      load();
    } catch (e) {
      setErr(e.message);
    }
  };

  const remove = async (d) => {
    try {
      await deleteWeight(d);
      load();
    } catch (e) {
      setErr(e.message);
    }
  };

  const { entries, summary } = data;
  const rows = entries.map((e) => ({ ...e, day: e.date.slice(5) }));

  return (
    <div>
      <form
        onSubmit={submit}
        style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}
      >
        <input
          type="date"
          value={date}
          max={localDate()}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="number"
          step="0.1"
          min="20"
          max="400"
          required
          placeholder="Weight (kg)"
          value={kg}
          onChange={(e) => setKg(e.target.value)}
        />
        <button>Save weight</button>
      </form>
      {err && <p style={{ color: "#d9534f" }}>{err}</p>}

      {summary && (
        <p>
          Latest: <b>{summary.latest} kg</b> · Change (last 90 days):{" "}
          <b>
            {summary.change_kg > 0 ? "+" : ""}
            {summary.change_kg} kg
          </b>
        </p>
      )}

      {rows.length === 0 ? (
        <p style={{ color: "#6b7780" }}>No weight entries yet.</p>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis domain={["dataMin - 2", "dataMax + 2"]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="weight_kg"
                stroke="#2e9e6b"
                strokeWidth={2}
                dot
              />
            </LineChart>
          </ResponsiveContainer>
          <table style={{ width: "100%", marginTop: 12 }}>
            <tbody>
              {[...entries].reverse().map((e) => (
                <tr key={e.date}>
                  <td>{e.date}</td>
                  <td>{e.weight_kg} kg</td>
                  <td>
                    <button onClick={() => remove(e.date)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <p style={{ color: "#6b7780", fontSize: 13 }}>
        Weight naturally 1-2 kg up/down aakum. Daily number-nekkal aazhchayile
        trend nokkuka.
      </p>
    </div>
  );
}
