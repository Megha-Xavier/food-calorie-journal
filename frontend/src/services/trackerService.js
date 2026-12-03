import { api } from "@/lib/apiService"; // foodService.js-ile import pole maattuka

const unwrap = (r) => (r && r.data !== undefined ? r.data : r);

export const getWater = async (date) =>
  unwrap(await api.get(`/water?date=${date}`));
export const addWater = async (date, delta) =>
  unwrap(await api.post("/water/add", { date, delta }));

export const getWeights = async (days = 90) =>
  unwrap(await api.get(`/weight?days=${days}`));
export const saveWeight = async (date, weight_kg) =>
  unwrap(await api.post("/weight", { date, weight_kg }));
export const deleteWeight = async (date) =>
  unwrap(await api.delete(`/weight/${date}`));

export const getStreak = async (today) =>
  unwrap(await api.get(`/streak?today=${today}`));
