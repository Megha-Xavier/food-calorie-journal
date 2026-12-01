import Link from "next/link";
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

function ProgressBar({ label, consumed, goal, percent, unit }) {
  const over = percent > 100;
  return (
    <div className="progress-block">
      <div className="progress-label">
        <span>{label}</span>
        <span>
          {consumed} / {goal} {unit} ({percent}%)
        </span>
      </div>
      <div className="progress-track">
        <div
          className={`progress-fill ${over ? "over" : ""}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function SummaryCard({ summary }) {
  const { totals, goals, progress } = summary;

  return (
    <section className="card">
      <h2>Daily summary</h2>

      <div className="stat-grid">
        <Stat label="Calories" value={totals.calories} unit="kcal" big />
        <Stat label="Protein" value={totals.protein} unit="g" />
        <Stat label="Carbs" value={totals.carbs} unit="g" />
        <Stat label="Fats" value={totals.fats} unit="g" />
      </div>

      {goals && progress ? (
        <>
          <ProgressBar
            label="Calories"
            consumed={totals.calories}
            goal={goals.daily_calories}
            percent={progress.calories_percent}
            unit="kcal"
          />
          <ProgressBar
            label="Protein"
            consumed={totals.protein}
            goal={goals.daily_protein}
            percent={progress.protein_percent}
            unit="g"
          />
          <p className="muted small">
            {progress.calories_remaining >= 0
              ? `${progress.calories_remaining} kcal remaining`
              : `${Math.abs(progress.calories_remaining)} kcal over your goal`}
          </p>
        </>
      ) : (
        <p className="muted">
          No daily goal set yet. <Link href="/goals">Goal set cheyyuka</Link>
        </p>
      )}
    </section>
  );
}
