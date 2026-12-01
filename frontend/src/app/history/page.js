"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ProtectedRoute from "@/components/ProtectedRoute";
import { addDays, formatShortDate, todayLocal } from "@/lib/dateUtils";
import { summaryService } from "@/services/summaryService";

function HistoryContent() {
  const [startDate, setStartDate] = useState(() => addDays(todayLocal(), -29));
  const [endDate, setEndDate] = useState(() => todayLocal());
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const rangeError =
    startDate && endDate && startDate > endDate
      ? "Start date, end date-inu munpu aayirikkanam"
      : "";

  useEffect(() => {
    if (rangeError) return;
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError("");
      try {
        const data = await summaryService.history({
          start_date: startDate,
          end_date: endDate,
          limit: 365,
        });
        if (!cancelled) setItems(data.items);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, rangeError]);

  return (
    <div>
      <h1>History</h1>

      <div className="filter-bar">
        <label className="field">
          From
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
        <label className="field">
          To
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
      </div>

      {rangeError && <p className="alert">{rangeError}</p>}
      {error && <p className="alert">{error}</p>}

      {loading && items.length === 0 && !rangeError && (
        <p className="muted">Loading...</p>
      )}

      {!loading && !rangeError && !error && items.length === 0 && (
        <p className="muted">Ee date range-il entries onnum illa.</p>
      )}

      {items.length > 0 && !rangeError && (
        <section className={`card ${loading ? "dim" : ""}`}>
          <p className="muted small">{items.length} days with entries</p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th className="num">Calories</th>
                  <th className="num">Protein</th>
                  <th className="num">Carbs</th>
                  <th className="num">Fats</th>
                  <th className="num">Entries</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.entry_date}>
                    <td>{formatShortDate(item.entry_date)}</td>
                    <td className="num">
                      <strong>{item.calories}</strong> kcal
                    </td>
                    <td className="num">{item.protein} g</td>
                    <td className="num">{item.carbs} g</td>
                    <td className="num">{item.fats} g</td>
                    <td className="num">{item.entries}</td>
                    <td>
                      <Link href={`/journal?date=${item.entry_date}`}>
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <ProtectedRoute>
      <HistoryContent />
    </ProtectedRoute>
  );
}
