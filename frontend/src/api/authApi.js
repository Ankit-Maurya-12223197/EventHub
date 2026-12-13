import { apiRequest } from "./apiClient";

export const authApi = {
  register(data) {
    return apiRequest("/auth/register", {
      method: "POST",
      body: data,
      auth: false,
    });
  },

  login(data) {
    return apiRequest("/auth/login", {
      method: "POST",
      body: data,
      auth: false,
    });
  },

  getMe() {
    return apiRequest("/auth/me");
  },
};