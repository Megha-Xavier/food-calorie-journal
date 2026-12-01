import { api } from "@/lib/apiService";

export const healthService = {
  check: () => api.get("/health", undefined, { auth: false }),
};
