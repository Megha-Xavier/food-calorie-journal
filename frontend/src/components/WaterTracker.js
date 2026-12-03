"use client";
import { useEffect, useState } from "react";
import { getWater, addWater } from "@/services/trackerService";
import { localDate } from "@/lib/dateUtils";

export default function WaterTracker() {
  const date = localDate();
  const [w, setW] = useState({ glasses: 0, goal: 8 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    getWater(date)
      .then(setW)
      .catch((e) => setErr(e.message));
  }, [date]);

  const change = async (delta) => {
    setBusy(true);
    setErr("");
    try {
      setW(await addWater(date, delta));
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  const pct = Math.min(100, Math.round((w.glasses / w.goal) * 100));

  return (
    <></>
    // <div
    //   style={{
    //     padding: 16,
    //     borderRadius: 12,
    //     background: "#eff6ff",
    //     border: "1px solid #bfdbfe",
    //   }}
    // >
    //   <h3 style={{ margin: 0 }}>💧 Water</h3>
    //   <div style={{ margin: "8px 0", fontSize: 22 }}>
    //     {Array.from({ length: Math.max(w.goal, w.glasses) }).map((_, i) => (
    //       <span key={i} style={{ opacity: i < w.glasses ? 1 : 0.2 }}>
    //         💧
    //       </span>
    //     ))}
    //   </div>
    //   <div style={{ color: "#6b7780", fontSize: 14 }}>
    //     {w.glasses} / {w.goal} glasses ({w.glasses * 250} ml) · {pct}%
    //     {w.glasses >= w.goal && " 🎉 Goal reached!"}
    //   </div>
    //   <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
    //     <button disabled={busy || w.glasses === 0} onClick={() => change(-1)}>
    //       − 1
    //     </button>
    //     <button disabled={busy} onClick={() => change(1)}>
    //       + 1 glass
    //     </button>
    //   </div>
    //   {err && <p style={{ color: "#d9534f" }}>{err}</p>}
    // </div>
  );
}
