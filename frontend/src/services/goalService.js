import { api } from "@/lib/apiService";

export const goalService = {
  get: () => api.get("/goals"),
  save: (payload) => api.put("/goals", payload),
};
