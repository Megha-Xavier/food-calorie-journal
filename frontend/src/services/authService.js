import { api } from "@/lib/apiService";
import { clearToken, setToken } from "@/lib/tokenStorage";

export const authService = {
  register: (payload) => api.post("/auth/register", payload, { auth: false }),

  async login(email, password) {
    const data = await api.post(
      "/auth/login",
      { email, password },
      { auth: false },
    );
    setToken(data.access_token);
    return data.user;
  },

  me: () => api.get("/auth/me"),

  logout() {
    clearToken();
  },
};
