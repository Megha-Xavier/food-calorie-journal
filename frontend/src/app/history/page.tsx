"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ProtectedRoute from "@/components/ProtectedRoute";
import { addDays, formatShortDate, todayLocal } from "@/lib/dateUtils";
import { summaryService } from "@/services/summaryService";
import styles from "./page.module.css";

type HistoryItem = {
  entry_date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  entries: number;
};

type HistoryResponse = {
  items: HistoryItem[];
};

function HistoryContent() {
  const [startDate, setStartDate] = useState(() => addDays(todayLocal(), -29));
  const [endDate, setEndDate] = useState(() => todayLocal());
  const [items, setItems] = useState<HistoryItem[]>([]);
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
        const data: HistoryResponse = await summaryService.history({
          start_date: startDate,
          end_date: endDate,
          limit: 365,
        });
        if (!cancelled) setItems(data.items);
      } catch (requestError: unknown) {
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load your history. Please try again.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, rangeError]);

  const showEmptyState =
    !loading && !rangeError && !error && items.length === 0;

  return (
    <section className={styles.page} aria-labelledby="history-title">
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>YOUR JOURNEY</span>
          <h1 id="history-title">Food history</h1>
          <p>Review your daily nutrition and revisit any day in your journal.</p>
        </div>
        <span className={styles.headerMark} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 7v5l3 2m5-2a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </header>

      <section className={styles.filterCard} aria-label="Filter history by date">
        <div className={styles.filterHeading}>
          <span className={styles.filterIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M7.5 3.75v3m9-3v3M4.5 9h15M6 5.25h12A1.5 1.5 0 0 1 19.5 6.75v12A1.5 1.5 0 0 1 18 20.25H6a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 6 5.25Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8 12.5h2m4 0h2M8 16h2"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <h2>Date range</h2>
            <p>Choose the days you want to review.</p>
          </div>
        </div>

        <div className={styles.dateFields}>
          <label className={styles.dateField}>
            <span>From</span>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              aria-invalid={Boolean(rangeError)}
            />
          </label>
          <span className={styles.dateDivider} aria-hidden="true">
            to
          </span>
          <label className={styles.dateField}>
            <span>To</span>
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              aria-invalid={Boolean(rangeError)}
            />
          </label>
        </div>
      </section>

      {rangeError && (
        <p className="alert" role="alert">
          {rangeError}
        </p>
      )}
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {loading && items.length === 0 && !rangeError && (
        <div className={styles.loading} role="status" aria-live="polite">
          <span className={styles.spinner} aria-hidden="true" />
          Loading your food history...
        </div>
      )}

      {showEmptyState && (
        <section className={styles.emptyState} aria-live="polite">
          <span className={styles.emptyIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M5 5.75A1.75 1.75 0 0 1 6.75 4h10.5A1.75 1.75 0 0 1 19 5.75v12.5A1.75 1.75 0 0 1 17.25 20H6.75A1.75 1.75 0 0 1 5 18.25V5.75Z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M8 8h8m-8 4h8m-8 4h4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <h2>No entries for these dates</h2>
          <p>Ee date range-il entries onnum illa.</p>
        </section>
      )}

      {items.length > 0 && !rangeError && (
        <section
          className={`${styles.resultsCard} ${loading ? styles.loadingResults : ""}`}
          aria-label="Daily nutrition history"
          aria-busy={loading}
        >
          <div className={styles.resultsHeading}>
            <div>
              <h2>Your daily summary</h2>
              <p>Nutrition totals for each day with logged entries.</p>
            </div>
            <span className={styles.countBadge} aria-live="polite">
              {items.length} {items.length === 1 ? "day" : "days"}
            </span>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col" className={styles.numeric}>
                    Calories
                  </th>
                  <th scope="col" className={styles.numeric}>
                    Protein
                  </th>
                  <th scope="col" className={styles.numeric}>
                    Carbs
                  </th>
                  <th scope="col" className={styles.numeric}>
                    Fats
                  </th>
                  <th scope="col" className={styles.numeric}>
                    Entries
                  </th>
                  <th scope="col">
                    <span className={styles.visuallyHidden}>Open journal</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.entry_date}>
                    <th scope="row" className={styles.dateCell}>
                      {formatShortDate(item.entry_date)}
                    </th>
                    <td className={styles.numeric}>
                      <strong>{item.calories}</strong>
                      <span className={styles.cellUnit}>kcal</span>
                    </td>
                    <td className={styles.numeric}>
                      {item.protein}
                      <span className={styles.cellUnit}>g</span>
                    </td>
                    <td className={styles.numeric}>
                      {item.carbs}
                      <span className={styles.cellUnit}>g</span>
                    </td>
                    <td className={styles.numeric}>
                      {item.fats}
                      <span className={styles.cellUnit}>g</span>
                    </td>
                    <td className={styles.numeric}>{item.entries}</td>
                    <td>
                      <Link
                        className={styles.openLink}
                        href={`/journal?date=${item.entry_date}`}
                        aria-label={`Open journal for ${formatShortDate(item.entry_date)}`}
                      >
                        Open
                        <span aria-hidden="true">→</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}

export default function HistoryPage() {
  return (
    <ProtectedRoute>
      <HistoryContent />
    </ProtectedRoute>
  );
}
