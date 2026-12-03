// "use client";

// import { useEffect, useState } from "react";

// import FoodForm from "@/components/FoodForm";
// import MealSection from "@/components/MealSection";
// import ProtectedRoute from "@/components/ProtectedRoute";
// import SummaryCard from "@/components/SummaryCard";
// import { MEALS } from "@/lib/constants";
// import { addDays, formatDisplayDate, todayLocal } from "@/lib/dateUtils";
// import { foodService } from "@/services/foodService";
// import { summaryService } from "@/services/summaryService";

// const ZERO_TOTALS = { calories: 0 };

// function JournalContent() {
//   const [selectedDate, setSelectedDate] = useState(() => {
//     const param = new URLSearchParams(window.location.search).get("date");
//     return param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : todayLocal();
//   });
//   const [entries, setEntries] = useState([]);
//   const [summary, setSummary] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [formState, setFormState] = useState(null);
//   const [refreshKey, setRefreshKey] = useState(0);

//   useEffect(() => {
//     let cancelled = false;

//     async function loadData() {
//       setLoading(true);
//       setError("");
//       try {
//         const [list, daySummary] = await Promise.all([
//           foodService.list({ entry_date: selectedDate, limit: 100 }),
//           summaryService.daily(selectedDate),
//         ]);
//         if (cancelled) return;
//         setEntries(list.items);
//         setSummary(daySummary);
//       } catch (err) {
//         if (!cancelled) setError(err.message);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     }

//     loadData();
//     return () => {
//       cancelled = true;
//     };
//   }, [selectedDate, refreshKey]);

//   function reload() {
//     setRefreshKey((key) => key + 1);
//   }

//   function changeDate(newDate) {
//     if (!newDate) return;
//     setFormState(null);
//     setSelectedDate(newDate);
//   }

//   async function handleCreate(payload) {
//     await foodService.create({ ...payload, entry_date: selectedDate });
//     setFormState(null);
//     reload();
//   }

//   async function handleUpdate(payload) {
//     const entry = formState.entry;
//     await foodService.replace(entry.id, {
//       ...payload,
//       entry_date: entry.entry_date,
//     });
//     setFormState(null);
//     reload();
//   }

//   async function handleDelete(entry) {
//     if (!window.confirm(`Delete "${entry.food_name}"?`)) return;
//     try {
//       await foodService.remove(entry.id);
//       reload();
//     } catch (err) {
//       setError(err.message);
//     }
//   }

//   function renderForm(meal) {
//     if (!formState || formState.meal !== meal) return null;

//     if (formState.mode === "edit") {
//       return (
//         <FoodForm
//           key={`edit-${formState.entry.id}`}
//           entry={formState.entry}
//           submitLabel="Update"
//           onSubmit={handleUpdate}
//           onCancel={() => setFormState(null)}
//         />
//       );
//     }

//     return (
//       <FoodForm
//         key={`add-${meal}`}
//         defaultMeal={meal}
//         submitLabel="Add entry"
//         onSubmit={handleCreate}
//         onCancel={() => setFormState(null)}
//       />
//     );
//   }

//   return (
//     <div>
//       <div className="date-bar">
//         <button
//           className="btn"
//           onClick={() => changeDate(addDays(selectedDate, -1))}
//         >
//           ←
//         </button>
//         <input
//           type="date"
//           value={selectedDate}
//           onChange={(event) => changeDate(event.target.value)}
//         />
//         <button
//           className="btn"
//           onClick={() => changeDate(addDays(selectedDate, 1))}
//         >
//           →
//         </button>
//         <button className="btn" onClick={() => changeDate(todayLocal())}>
//           Today
//         </button>
//       </div>

//       <h1>{formatDisplayDate(selectedDate)}</h1>

//       {error && (
//         <p className="alert">
//           {error}{" "}
//           <button className="btn btn-small" onClick={reload}>
//             Retry
//           </button>
//         </p>
//       )}

//       {!summary && loading && <p className="muted">Loading...</p>}

//       {summary && (
//         <div className={loading ? "dim" : ""}>
//           <SummaryCard summary={summary} />

//           {MEALS.map((meal) => (
//             <MealSection
//               key={meal.key}
//               meal={meal}
//               totals={summary.meals[meal.key] ?? ZERO_TOTALS}
//               entries={entries.filter((entry) => entry.meal_type === meal.key)}
//               formNode={renderForm(meal.key)}
//               onAdd={(mealKey) => setFormState({ mode: "add", meal: mealKey })}
//               onEdit={(entry) =>
//                 setFormState({ mode: "edit", meal: entry.meal_type, entry })
//               }
//               onDelete={handleDelete}
//             />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// export default function JournalPage() {
//   return (
//     <ProtectedRoute>
//       <JournalContent />
//     </ProtectedRoute>
//   );
// }
"use client";

import { useEffect, useState } from "react";

import AIAddPanel from "@/components/AIAddPanel";
import FoodForm from "@/components/FoodForm";
import MealSection from "@/components/MealSection";
import ProtectedRoute from "@/components/ProtectedRoute";
import SummaryCard from "@/components/SummaryCard";
import { MEALS } from "@/lib/constants";
import { addDays, formatDisplayDate, todayLocal } from "@/lib/dateUtils";
import { foodService } from "@/services/foodService";
import { summaryService } from "@/services/summaryService";

const ZERO_TOTALS = { calories: 0 };

function JournalContent() {
  const [selectedDate, setSelectedDate] = useState(() => {
    const param = new URLSearchParams(window.location.search).get("date");
    return param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : todayLocal();
  });
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState(null);
  const [showAI, setShowAI] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError("");
      try {
        const [list, daySummary] = await Promise.all([
          foodService.list({ entry_date: selectedDate, limit: 100 }),
          summaryService.daily(selectedDate),
        ]);
        if (cancelled) return;
        setEntries(list.items);
        setSummary(daySummary);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [selectedDate, refreshKey]);

  function reload() {
    setRefreshKey((key) => key + 1);
  }

  function changeDate(newDate) {
    if (!newDate) return;
    setFormState(null);
    setShowAI(false);
    setMessage("");
    setSelectedDate(newDate);
  }

  function openAI() {
    setFormState(null);
    setMessage("");
    setShowAI(true);
  }

  function handleAISaved(count) {
    setShowAI(false);
    setMessage(`${count} AI ${count === 1 ? "entry" : "entries"} added`);
    reload();
  }

  async function handleCreate(payload) {
    setMessage("");
    await foodService.create({ ...payload, entry_date: selectedDate });
    setFormState(null);
    reload();
  }

  async function handleUpdate(payload) {
    setMessage("");
    const entry = formState.entry;
    await foodService.replace(entry.id, {
      ...payload,
      entry_date: entry.entry_date,
    });
    setFormState(null);
    reload();
  }

  async function handleDelete(entry) {
    if (!window.confirm(`Delete "${entry.food_name}"?`)) return;
    setMessage("");
    try {
      await foodService.remove(entry.id);
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  function renderForm(meal) {
    if (!formState || formState.meal !== meal) return null;

    if (formState.mode === "edit") {
      return (
        <FoodForm
          key={`edit-${formState.entry.id}`}
          entry={formState.entry}
          submitLabel="Update"
          onSubmit={handleUpdate}
          onCancel={() => setFormState(null)}
        />
      );
    }

    return (
      <FoodForm
        key={`add-${meal}`}
        defaultMeal={meal}
        submitLabel="Add entry"
        onSubmit={handleCreate}
        onCancel={() => setFormState(null)}
      />
    );
  }

  return (
    <div>
      <div className="date-bar">
        <button
          className="btn"
          onClick={() => changeDate(addDays(selectedDate, -1))}
        >
          ←
        </button>
        <input
          type="date"
          value={selectedDate}
          onChange={(event) => changeDate(event.target.value)}
        />
        <button
          className="btn"
          onClick={() => changeDate(addDays(selectedDate, 1))}
        >
          →
        </button>
        <button className="btn" onClick={() => changeDate(todayLocal())}>
          Today
        </button>
      </div>

      <h1>{formatDisplayDate(selectedDate)}</h1>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={openAI} disabled={showAI}>
          {/* ✨ AI Add */}
          AI Add
        </button>
      </div>

      {message && <p className="success">{message}</p>}

      {error && (
        <p className="alert">
          {error}{" "}
          <button className="btn btn-small" onClick={reload}>
            Retry
          </button>
        </p>
      )}

      {showAI && (
        <AIAddPanel
          entryDate={selectedDate}
          onSaved={handleAISaved}
          onCancel={() => setShowAI(false)}
        />
      )}

      {!summary && loading && <p className="muted">Loading...</p>}

      {summary && (
        <div className={loading ? "dim" : ""}>
          <SummaryCard summary={summary} />

          {MEALS.map((meal) => (
            <MealSection
              key={meal.key}
              meal={meal}
              totals={summary.meals[meal.key] ?? ZERO_TOTALS}
              entries={entries.filter((entry) => entry.meal_type === meal.key)}
              formNode={renderForm(meal.key)}
              onAdd={(mealKey) => {
                setShowAI(false);
                setFormState({ mode: "add", meal: mealKey });
              }}
              onEdit={(entry) => {
                setShowAI(false);
                setFormState({ mode: "edit", meal: entry.meal_type, entry });
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function JournalPage() {
  return (
    <ProtectedRoute>
      <JournalContent />
    </ProtectedRoute>
  );
}
