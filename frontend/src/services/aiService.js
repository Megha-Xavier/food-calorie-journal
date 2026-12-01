import { api } from "@/lib/apiService";

const AI_TIMEOUT_MS = 130000;

export const aiService = {
  analyze: (description) =>
    api.post("/ai/analyze", { description }, { timeout: AI_TIMEOUT_MS }),
  confirm: (payload) => api.post("/ai/confirm", payload),
};
