import { api } from "@/lib/apiService";

const AI_TIMEOUT_MS = 130000;

export const aiService = {
  analyze: (description) =>
    api.post("/ai/analyze", { description }, { timeout: AI_TIMEOUT_MS }),
  analyzeInput: ({ description, image }) => {
    const formData = new FormData();
    formData.append("description", description);
    if (image) {
      formData.append("image", image, "meal.jpg");
    }
    return api.post("/ai/analyze-input", formData, { timeout: AI_TIMEOUT_MS });
  },
  confirm: (payload) => api.post("/ai/confirm", payload),
};
