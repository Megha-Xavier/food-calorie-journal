import { api } from "@/lib/apiService";

export const summaryService = {
  daily: (entryDate) => api.get("/summary", { entry_date: entryDate }),
  history: (params) => api.get("/history", params),
};
