"use client";
import ProtectedRoute from "@/components/ProtectedRoute";
import WeightTracker from "@/components/WeightTracker";

export default function WeightPage() {
  return (
    <ProtectedRoute>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: 16 }}>
        <h1>⚖️ Weight tracker</h1>
        <WeightTracker />
      </div>
    </ProtectedRoute>
  );
}
