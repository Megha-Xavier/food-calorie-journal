"use client";

import { useEffect, useState, type FormEvent } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { goalService } from "@/services/goalService";
import styles from "./page.module.css";

type GoalResponse = {
  daily_calories: number;
  daily_protein: number;
};

type GoalRequestError = Error & {
  status?: number;
};

function isGoalRequestError(error: unknown): error is GoalRequestError {
  return error instanceof Error && "status" in error;
}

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
        const goals: GoalResponse = await goalService.get();
        if (cancelled) return;
        setCalories(String(goals.daily_calories));
        setProtein(String(goals.daily_protein));
        setHasGoal(true);
      } catch (requestError: unknown) {
        if (cancelled) return;
        if (
          !isGoalRequestError(requestError) ||
          requestError.status !== 404
        ) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load your goals. Please try again.",
          );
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to save your goals. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className={styles.loading} role="status" aria-live="polite">
        <span className={styles.spinner} aria-hidden="true" />
        Loading your daily goals...
      </div>
    );
  }

  return (
    <section className={styles.page} aria-labelledby="goals-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>YOUR NUTRITION PLAN</span>
          <h1 id="goals-title">Daily goals</h1>
          <p>
            Choose the targets that keep your nutrition routine focused and
            achievable.
          </p>
        </div>
        <span
          className={`${styles.status} ${hasGoal ? styles.statusActive : ""}`}
        >
          <span className={styles.statusDot} aria-hidden="true" />
          {hasGoal ? "Goals active" : "Not set yet"}
        </span>
      </header>

      <div className={styles.content}>
        <section className={styles.formCard} aria-label="Set daily goals">
          <div className={styles.cardHeading}>
            <div className={styles.iconBox} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3.5 19 6v5.1c0 4.4-2.9 7.5-7 9.4-4.1-1.9-7-5-7-9.4V6l7-2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h2>Nutrition targets</h2>
              <p>Adjust your daily calorie and protein targets.</p>
            </div>
          </div>

          {!hasGoal && (
            <p className={styles.firstGoalNote}>
              Goal set cheythittilla. Calories-um protein-um set cheyyuka,
              appol Journal-um Dashboard-um progress kaanikkum.
            </p>
          )}

          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="success" role="status">
              {message}
            </p>
          )}

          <form className={styles.form} onSubmit={handleSubmit}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Daily calories</span>
              <span className={styles.inputWrap}>
                <input
                  type="number"
                  value={calories}
                  onChange={(event) => setCalories(event.target.value)}
                  min="1"
                  max="10000"
                  step="any"
                  required
                  placeholder="e.g. 2000"
                  aria-describedby="calories-help"
                />
                <span className={styles.unit}>kcal / day</span>
              </span>
              <span id="calories-help" className={styles.fieldHelp}>
                Your daily energy target
              </span>
            </label>

            <label className={styles.field}>
              <span className={styles.fieldLabel}>Daily protein</span>
              <span className={styles.inputWrap}>
                <input
                  type="number"
                  value={protein}
                  onChange={(event) => setProtein(event.target.value)}
                  min="1"
                  max="1000"
                  step="any"
                  required
                  placeholder="e.g. 80"
                  aria-describedby="protein-help"
                />
                <span className={styles.unit}>g / day</span>
              </span>
              <span id="protein-help" className={styles.fieldHelp}>
                Your daily protein target
              </span>
            </label>

            <button
              type="submit"
              className={`btn btn-primary ${styles.submit}`}
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className={styles.buttonSpinner} aria-hidden="true" />
                  Saving...
                </>
              ) : hasGoal ? (
                "Update goals"
              ) : (
                "Save goals"
              )}
            </button>
          </form>
        </section>

        <aside className={styles.overview}>
          <div className={styles.overviewTop}>
            <span className={styles.overviewIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M4.5 19.5h15M6.5 16V10m5.5 6V5m5.5 11v-4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M5 6.5h.01M18.5 7h.01"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className={styles.overviewLabel}>AT A GLANCE</span>
          </div>
          <h2>Your targets, your progress</h2>
          <p className={styles.overviewCopy}>
            Your goals help Journal and Dashboard show progress that reflects
            what matters to you.
          </p>

          <div className={styles.targetList}>
            <div className={styles.targetRow}>
              <span className={styles.targetIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 7v5l3.3 2"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M16.5 3.8v4h4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className={styles.targetText}>
                <span>Calories</span>
                <strong>
                  {hasGoal ? `${Number(calories).toLocaleString()} kcal` : "Set a target"}
                </strong>
              </span>
            </div>
            <div className={styles.targetRow}>
              <span className={`${styles.targetIcon} ${styles.proteinIcon}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M7.5 4.5h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M9 8h6m-6 4h6m-6 4h3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className={styles.targetText}>
                <span>Protein</span>
                <strong>{hasGoal ? `${protein} g` : "Set a target"}</strong>
              </span>
            </div>
          </div>

          <p className={styles.tip}>
            <span aria-hidden="true">✦</span>
            You can update your targets whenever your routine changes.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default function GoalsPage() {
  return (
    <ProtectedRoute>
      <GoalsContent />
    </ProtectedRoute>
  );
}
