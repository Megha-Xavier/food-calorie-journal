"use client";
import { useEffect, useState } from "react";
import { getStreak } from "@/services/trackerService";
import { localDate } from "@/lib/dateUtils";

export default function StreakBadge({ refreshKey }) {
  const [s, setS] = useState(null);

  useEffect(() => {
    getStreak(localDate())
      .then(setS)
      .catch(() => {});
  }, [refreshKey]);

  if (!s) return null;
  return (
    <></>
    // <div
    //   style={{
    //     padding: 16,
    //     borderRadius: 12,
    //     background: "#fff7ed",
    //     border: "1px solid #fed7aa",
    //   }}
    // >
    //   {/* <div style={{ fontSize: 28, fontWeight: 700 }}>
    //     🔥 {s.current} day streak
    //   </div>
    //   <div style={{ color: "#6b7780", fontSize: 14 }}>
    //     Longest: {s.longest} days ·{" "}
    //     {s.logged_today
    //       ? "Today logged ✅"
    //       : "Log a meal today to keep your streak!"}
    //   </div> */}
    // </div>
  );
}
