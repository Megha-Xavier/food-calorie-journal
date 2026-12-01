"use client";

import { useState } from "react";

import { MEALS } from "@/lib/constants";

const NUMBER_FIELDS = [
  { name: "calories", label: "Calories (kcal)", required: true },
  { name: "protein", label: "Protein (g)" },
  { name: "carbs", label: "Carbs (g)" },
  { name: "fats", label: "Fats (g)" },
];

function toFormValues(entry) {
  return {
    food_name: entry.food_name,
    meal_type: entry.meal_type,
    quantity: entry.quantity,
    calories: String(entry.calories),
    protein: String(entry.protein),
    carbs: String(entry.carbs),
    fats: String(entry.fats),
  };
}

export default function FoodForm({
  entry,
  defaultMeal,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(() =>
    entry
      ? toFormValues(entry)
      : {
          food_name: "",
          meal_type: defaultMeal,
          quantity: "",
          calories: "",
          protein: "",
          carbs: "",
          fats: "",
        },
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        food_name: values.food_name.trim(),
        meal_type: values.meal_type,
        quantity: values.quantity.trim(),
        calories: Number(values.calories),
        protein: Number(values.protein || 0),
        carbs: Number(values.carbs || 0),
        fats: Number(values.fats || 0),
      });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h3>{entry ? "Edit entry" : "Add food"}</h3>

      {error && <p className="alert">{error}</p>}

      <div className="field-row">
        <label className="field">
          Food name
          <input
            name="food_name"
            value={values.food_name}
            onChange={handleChange}
            placeholder="e.g. Idli"
            required
            maxLength={100}
          />
        </label>

        <label className="field">
          Meal
          <select
            name="meal_type"
            value={values.meal_type}
            onChange={handleChange}
          >
            {MEALS.map((meal) => (
              <option key={meal.key} value={meal.key}>
                {meal.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        Quantity
        <input
          name="quantity"
          value={values.quantity}
          onChange={handleChange}
          placeholder="e.g. 3 pieces"
          required
          maxLength={50}
        />
      </label>

      <div className="field-grid">
        {NUMBER_FIELDS.map((field) => (
          <label className="field" key={field.name}>
            {field.label}
            <input
              type="number"
              name={field.name}
              value={values[field.name]}
              onChange={handleChange}
              min="0"
              step="any"
              required={field.required}
            />
          </label>
        ))}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
