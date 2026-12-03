"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import MacroPie from "@/components/charts/MacroPie";
import TrendChart from "@/components/charts/TrendChart";
import ProtectedRoute from "@/components/ProtectedRoute";
import { addDays, todayLocal } from "@/lib/dateUtils";
import { dashboardService } from "@/services/dashboardService";
import StreakBadge from "@/components/StreakBadge";
import WaterTracker from "@/components/WaterTracker";

const RANGES = [7, 14, 30];

function Stat({ label, value, unit, big = false }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${big ? "big" : ""}`}>
        {value} <span className="small muted">{unit}</span>
      </div>
    </div>
  );
}

function DashboardContent() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");
      const endDate = todayLocal();
      const startDate = addDays(endDate, -(days - 1));
      try {
        const [trend, macros, progress] = await Promise.all([
          dashboardService.trend(endDate, days),
          dashboardService.macros(startDate, endDate),
          dashboardService.goalProgress(endDate, days),
        ]);
        if (cancelled) return;
        setData({ trend, macros, progress });
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [days]);

  const goals = data?.progress.goals;

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="range-bar">
        {RANGES.map((range) => (
          <button
            key={range}
            className={`btn ${days === range ? "btn-primary" : ""}`}
            onClick={() => setDays(range)}
          >
            Last {range} days
          </button>
        ))}
      </div>

      {error && <p className="alert">{error}</p>}
      {!data && loading && <p className="muted">Loading...</p>}

      {data && (
        <div className={loading ? "dim" : ""}>
          <section className="card">
            <h2>Last {days} days</h2>

            <div className="stat-grid">
              <Stat
                label="Avg calories / day"
                value={data.progress.average_calories}
                unit="kcal"
                big
              />
              <Stat
                label="Avg protein / day"
                value={data.progress.average_protein}
                unit="g"
              />
              <Stat
                label="Days logged"
                value={`${data.progress.days_logged} / ${days}`}
              />
              <Stat
                label="Calorie goal met"
                value={
                  goals
                    ? `${data.progress.calories_goal_days_met} / ${data.progress.days_logged}`
                    : "-"
                }
                unit={goals ? "days" : ""}
              />
            </div>

            {goals ? (
              <p className="muted small">
                Protein goal ({goals.daily_protein} g) met:{" "}
                {data.progress.protein_goal_days_met} /{" "}
                {data.progress.days_logged} logged days. Calorie goal of{" "}
                {goals.daily_calories} kcal met on{" "}
                {data.progress.calories_goal_days_met} logged{" "}
                {data.progress.calories_goal_days_met === 1 ? "day" : "days"}.
              </p>
            ) : (
              <p className="muted small">
                Goal set cheythittilla.{" "}
                <Link href="/goals">Goal set cheyyuka</Link>
              </p>
            )}
          </section>

          <section className="card">
            <h2>Calories per day</h2>
            <TrendChart
              items={data.trend.items}
              dataKey="calories"
              goal={data.trend.goals?.daily_calories}
              unit="kcal"
              color="#2f9e6f"
            />
          </section>

          <div className="chart-grid">
            <section className="card">
              <h2>Protein per day</h2>
              <TrendChart
                items={data.trend.items}
                dataKey="protein"
                goal={data.trend.goals?.daily_protein}
                unit="g"
                color="#5b7cfa"
              />
            </section>

            <section className="card">
              <h2>Macro split</h2>
              <MacroPie macros={data.macros} />
              <p className="muted small">
                Calculated based on calories (protein and carbohydrates: 4 kcal
                per gram; fats: 9 kcal per gram).
              </p>
            </section>
          </div>
        </div>
      )}
      <div
        style={{
          display: "grid",
          gap: 12,
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          margin: "12px 0",
        }}
      >
        <StreakBadge />
        <WaterTracker />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
