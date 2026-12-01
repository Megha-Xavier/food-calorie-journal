import { api } from "@/lib/apiService";

export const foodService = {
  list: (params) => api.get("/foods", params),
  getById: (id) => api.get(`/foods/${id}`),
  create: (payload) => api.post("/foods", payload),
  replace: (id, payload) => api.put(`/foods/${id}`, payload),
  update: (id, payload) => api.patch(`/foods/${id}`, payload),
  remove: (id) => api.delete(`/foods/${id}`),
};
