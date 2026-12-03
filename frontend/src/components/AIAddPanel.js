"use client";

import { useEffect, useRef, useState } from "react";

import { formatDisplayDate } from "@/lib/dateUtils";
import { MEALS } from "@/lib/constants";
import { aiService } from "@/services/aiService";

const MIN_LENGTH = 3;
const MAX_LENGTH = 300;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const NUMBER_FIELDS = [
  { name: "calories", label: "Calories (kcal)", max: 10000 },
  { name: "protein", label: "Protein (g)", max: 1000 },
  { name: "carbs", label: "Carbs (g)", max: 1000 },
  { name: "fats", label: "Fats (g)", max: 1000 },
];

const HINTS = {
  422: "Food oru description pole ezhuthuka, e.g. 2 idli and 1 bowl sambar.",
  429: "Kurachu neram kazhinju veendum try cheyyuka.",
  502: "AI thettaya answer thannu. Veendum try cheyyuka.",
  503: "Ollama run aakunnundo ennu nokkuka (tray-il Ollama icon, allenkil http://localhost:11434).",
  504: "AI-inu neram edukkunnu. Description cheruthaakki veendum try cheyyuka.",
};

let nextRowKey = 1;

function guessMeal() {
  const hour = new Date().getHours();
  if (hour < 11) return "breakfast";
  if (hour < 16) return "lunch";
  if (hour < 19) return "snack";
  return "dinner";
}

function toRow(item) {
  return {
    key: nextRowKey++,
    food_name: item.food_name,
    quantity: item.quantity,
    calories: String(item.calories),
    protein: String(item.protein),
    carbs: String(item.carbs),
    fats: String(item.fats),
  };
}

function sumRows(rows) {
  const totals = { calories: 0, protein: 0, carbs: 0, fats: 0 };
  for (const row of rows) {
    for (const key of Object.keys(totals)) {
      totals[key] += Number(row[key]) || 0;
    }
  }
  for (const key of Object.keys(totals)) {
    totals[key] = Math.round(totals[key] * 10) / 10;
  }
  return totals;
}

function buildPayloadItems(rows) {
  if (rows.length === 0) {
    return { error: "Kurachathu oru item venam" };
  }

  const items = [];
  for (const [index, row] of rows.entries()) {
    const label = `Item ${index + 1}`;
    const foodName = row.food_name.trim();
    const quantity = row.quantity.trim();

    if (!foodName) return { error: `${label}: food name venam` };
    if (!quantity) return { error: `${label}: quantity venam` };

    const item = { food_name: foodName, quantity };
    for (const field of NUMBER_FIELDS) {
      const raw = String(row[field.name]).trim();
      const value = Number(raw);
      if (raw === "" || Number.isNaN(value) || value < 0 || value > field.max) {
        return {
          error: `${label}: ${field.label} 0 muthal ${field.max} vare aayirikkanam`,
        };
      }
      item[field.name] = value;
    }
    items.push(item);
  }
  return { items };
}

export default function AIAddPanel({ entryDate, onSaved, onCancel }) {
  const [step, setStep] = useState("input");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const imageInputRef = useRef(null);
  const [mealType, setMealType] = useState(() => guessMeal());
  const [rows, setRows] = useState([]);
  const [notes, setNotes] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(0);

  useEffect(() => {
    if (!analyzing) return;
    const timer = setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => clearInterval(timer);
  }, [analyzing]);

  const totals = sumRows(rows);
  const hint = HINTS[errorStatus];

  function showError(message, status = 0) {
    setError(message);
    setErrorStatus(status);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setImage(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImage(null);
      event.target.value = "";
      showError("Upload a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImage(null);
      event.target.value = "";
      showError("Image must be 5 MB or smaller.");
      return;
    }

    setImage(file);
    showError("");
  }

  async function handleAnalyze(event) {
    event.preventDefault();
    const text = description.trim();

    if (!image && text.length < MIN_LENGTH) {
      showError(`Description kurachathu ${MIN_LENGTH} characters venam`);
      return;
    }

    showError("");
    setElapsed(0);
    setAnalyzing(true);
    try {
      const result = image
        ? await aiService.analyzeInput({ description: text, image })
        : await aiService.analyze(text);
      setRows(result.items.map(toRow));
      setNotes(result.notes);
      setStep("review");
    } catch (err) {
      showError(err.message, err.status ?? 0);
    } finally {
      setAnalyzing(false);
    }
  }

  function updateRow(key, field, value) {
    setRows((previous) =>
      previous.map((row) =>
        row.key === key ? { ...row, [field]: value } : row,
      ),
    );
  }

  function removeRow(key) {
    setRows((previous) => previous.filter((row) => row.key !== key));
  }

  async function handleSave() {
    const { error: validationError, items } = buildPayloadItems(rows);
    if (validationError) {
      showError(validationError);
      return;
    }

    showError("");
    setSaving(true);
    try {
      const result = await aiService.confirm({
        meal_type: mealType,
        entry_date: entryDate,
        items,
      });
      onSaved(result.total);
    } catch (err) {
      showError(err.message, err.status ?? 0);
      setSaving(false);
    }
  }

  const errorBox = error && (
    <div className="alert">
      {error}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );

  if (step === "input") {
    return (
      <form className="card form-card" onSubmit={handleAnalyze}>
        <h3>✨ AI food analysis</h3>
        <p className="muted small">
          Enter the food you ate. AI will estimate the approximate calories,
          protein, carbohydrates, and fats. You can review the details before
          saving. Date: <strong>{formatDisplayDate(entryDate)}</strong>
        </p>

        {errorBox}

        <label className="field">
          What did you eat?
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. 2 idli and 1 bowl sambar"
            maxLength={MAX_LENGTH}
            disabled={analyzing}
          />
          <span className="muted small">
            {description.length} / {MAX_LENGTH}
          </span>
        </label>

        <label className="field">
          Food image (optional)
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            disabled={analyzing}
          />
          <span className="muted small">
            JPEG, PNG, or WebP; maximum 5 MB. Use an image, text, or both.
          </span>
          {image && (
            <span className="small">
              {image.name}{" "}
              <button
                type="button"
                className="btn btn-small"
                onClick={() => {
                  setImage(null);
                  if (imageInputRef.current) imageInputRef.current.value = "";
                }}
                disabled={analyzing}
              >
                Remove image
              </button>
            </span>
          )}
        </label>

        <label className="field">
          Meal
          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            disabled={analyzing}
          >
            {MEALS.map((meal) => (
              <option key={meal.key} value={meal.key}>
                {meal.label}
              </option>
            ))}
          </select>
        </label>

        {analyzing && (
          <p className="muted small">
            <span className="spinner" />
            Analyzing... {elapsed}s. The model may take up to 1 minute to load
            the first time.
          </p>
        )}

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={analyzing}
          >
            {analyzing ? "Analyzing..." : "Analyze"}
          </button>
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <section className="card form-card">
      <h3>Review AI estimate</h3>

      <p className="warn-box">
        ⚠️ Ithu AI-yude <strong>approximate</strong> estimate aanu.
        Thettundenkil thiruthuka, ennittu save cheyyuka.
      </p>
      {notes && <p className="muted small">AI note: {notes}</p>}

      {errorBox}

      {rows.length === 0 && (
        <p className="muted">
          Ellaa items-um remove cheythu. Back click cheyyuka.
        </p>
      )}

      {rows.map((row, index) => (
        <div className="ai-item" key={row.key}>
          <div className="ai-item-head">
            <strong>Item {index + 1}</strong>
            <button
              type="button"
              className="btn btn-small btn-danger"
              onClick={() => removeRow(row.key)}
              disabled={saving}
            >
              Remove
            </button>
          </div>

          <div className="field-row">
            <label className="field">
              Food name
              <input
                value={row.food_name}
                onChange={(e) =>
                  updateRow(row.key, "food_name", e.target.value)
                }
                maxLength={100}
              />
            </label>
            <label className="field">
              Quantity
              <input
                value={row.quantity}
                onChange={(e) => updateRow(row.key, "quantity", e.target.value)}
                maxLength={50}
              />
            </label>
          </div>

          <div className="field-grid">
            {NUMBER_FIELDS.map((field) => (
              <label className="field" key={field.name}>
                {field.label}
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={row[field.name]}
                  onChange={(e) =>
                    updateRow(row.key, field.name, e.target.value)
                  }
                />
              </label>
            ))}
          </div>
        </div>
      ))}

      <div className="stat-grid">
        <div className="stat">
          <div className="stat-label">Total calories</div>
          <div className="stat-value big">
            {totals.calories} <span className="small muted">kcal</span>
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Protein</div>
          <div className="stat-value">
            {totals.protein} <span className="small muted">g</span>
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Carbs</div>
          <div className="stat-value">
            {totals.carbs} <span className="small muted">g</span>
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Fats</div>
          <div className="stat-value">
            {totals.fats} <span className="small muted">g</span>
          </div>
        </div>
      </div>

      <p className="muted small">
        Saving to{" "}
        <strong>{MEALS.find((meal) => meal.key === mealType)?.label}</strong> on{" "}
        {formatDisplayDate(entryDate)}
      </p>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSave}
          disabled={saving || rows.length === 0}
        >
          {saving ? "Saving..." : `Save to journal (${rows.length})`}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            showError("");
            setStep("input");
          }}
          disabled={saving}
        >
          ← Back
        </button>
        <button
          type="button"
          className="btn"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </section>
  );
}
