export default function MealSection({
  meal,
  totals,
  entries,
  formNode,
  onAdd,
  onEdit,
  onDelete,
}) {
  return (
    <section className="card">
      <div className="meal-header">
        <h2>
          {meal.icon} {meal.label}
        </h2>
        <div className="meal-header-right">
          <span className="muted">{totals.calories} kcal</span>
          <button
            className="btn btn-small btn-primary"
            onClick={() => onAdd(meal.key)}
          >
            + Add
          </button>
        </div>
      </div>

      {formNode}

      {entries.length === 0 && !formNode && (
        <p className="muted small">No entries yet.</p>
      )}

      <ul className="entry-list">
        {entries.map((entry) => (
          <li key={entry.id} className="entry">
            <div>
              <strong>{entry.food_name}</strong>
              {entry.source === "ai" && <span className="badge">AI</span>}
              <div className="muted small">{entry.quantity}</div>
            </div>

            <div className="entry-nums">
              <strong>{entry.calories} kcal</strong>
              <span className="muted small">
                P {entry.protein}g · C {entry.carbs}g · F {entry.fats}g
              </span>
            </div>

            <div className="entry-actions">
              <button className="btn btn-small" onClick={() => onEdit(entry)}>
                Edit
              </button>
              <button
                className="btn btn-small btn-danger"
                onClick={() => onDelete(entry)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
