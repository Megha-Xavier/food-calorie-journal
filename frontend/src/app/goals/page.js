"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { goalService } from "@/services/goalService";

function GoalsContent() {
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [hasGoal, setHasGoal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadGoals() {
      try {
        const goals = await goalService.get();
        if (cancelled) return;
        setCalories(String(goals.daily_calories));
        setProtein(String(goals.daily_protein));
        setHasGoal(true);
      } catch (err) {
        if (cancelled) return;
        if (err.status !== 404) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadGoals();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const dailyCalories = Number(calories);
    const dailyProtein = Number(protein);

    if (!(dailyCalories > 0) || !(dailyProtein > 0)) {
      setError("Calories-um protein-um 0-ilum kooduthal aayirikkanam");
      return;
    }

    setSaving(true);
    try {
      await goalService.save({
        daily_calories: dailyCalories,
        daily_protein: dailyProtein,
      });
      setHasGoal(true);
      setMessage("Goals saved");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading...</p>;
  }

  return (
    <div className="card auth-card">
      <h1>Daily goals</h1>

      {!hasGoal && (
        <p className="muted">
          Goal set cheythittilla. Calories-um protein-um set cheyyuka, appol
          Journal-um Dashboard-um progress kaanikkum.
        </p>
      )}

      {error && <p className="alert">{error}</p>}
      {message && <p className="success">{message}</p>}

      <form onSubmit={handleSubmit}>
        <label className="field">
          Daily calories (kcal)
          <input
            type="number"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            min="1"
            max="10000"
            step="any"
            required
            placeholder="e.g. 2000"
          />
        </label>

        <label className="field">
          Daily protein (g)
          <input
            type="number"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            min="1"
            max="1000"
            step="any"
            required
            placeholder="e.g. 80"
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : hasGoal ? "Update goals" : "Save goals"}
        </button>
      </form>
    </div>
  );
}

export default function GoalsPage() {
  return (
    <ProtectedRoute>
      <GoalsContent />
    </ProtectedRoute>
  );
}
