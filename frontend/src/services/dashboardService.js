import { api } from "@/lib/apiService";

export const dashboardService = {
  trend: (endDate, days = 7) =>
    api.get("/dashboard/trend", { end_date: endDate, days }),
  macros: (startDate, endDate) =>
    api.get("/dashboard/macros", { start_date: startDate, end_date: endDate }),
  goalProgress: (endDate, days = 7) =>
    api.get("/dashboard/goal-progress", { end_date: endDate, days }),
};
