import { create } from "zustand";
import api from "../api/axios";

function loadUser() {
  try {
    const raw = localStorage.getItem("pawnest_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create((set, get) => ({
  user: loadUser(),
  isAuthenticated: !!loadUser(),
  loading: false,
  sessionChecked: false,
  error: null,

  // Confirms the cached session is still valid against the current backend/DB.
  // This protects against stale tokens left in localStorage from a previous
  // backend/database (e.g. after switching from SQLite to Postgres, or after
  // the DB was reseeded) - without this, a stale token silently 401s on
  // every request instead of prompting a fresh login.
  async verifySession() {
    const token = localStorage.getItem("pawnest_access_token");
    if (!token) {
      set({ sessionChecked: true });
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      localStorage.setItem("pawnest_user", JSON.stringify(data.data.user));
      set({ user: data.data.user, isAuthenticated: true, sessionChecked: true });
    } catch {
      localStorage.removeItem("pawnest_access_token");
      localStorage.removeItem("pawnest_refresh_token");
      localStorage.removeItem("pawnest_user");
      set({ user: null, isAuthenticated: false, sessionChecked: true });
    }
  },

  async login(email, password) {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      const { user, accessToken, refreshToken } = data.data;
      localStorage.setItem("pawnest_access_token", accessToken);
      localStorage.setItem("pawnest_refresh_token", refreshToken);
      localStorage.setItem("pawnest_user", JSON.stringify(user));
      set({ user, isAuthenticated: true, loading: false });
      return { success: true, user };
    } catch (err) {
      const message = err.response?.data?.message || "Login failed. Please try again.";
      set({ loading: false, error: message });
      return { success: false, message };
    }
  },

  async register(payload) {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post("/auth/register", payload);
      const { user, accessToken, refreshToken } = data.data;
      localStorage.setItem("pawnest_access_token", accessToken);
      localStorage.setItem("pawnest_refresh_token", refreshToken);
      localStorage.setItem("pawnest_user", JSON.stringify(user));
      set({ user, isAuthenticated: true, loading: false });
      return { success: true, user };
    } catch (err) {
      const rawErrors = err.response?.data?.errors;
      const formattedErrors = Array.isArray(rawErrors)
        ? rawErrors
            .map((e) => (typeof e === "string" ? e : e?.message || e?.msg || ""))
            .filter(Boolean)
            .join(" ")
        : "";
      const message =
        formattedErrors ||
        err.response?.data?.message ||
        "Registration failed. Please try again.";
      set({ loading: false, error: message });
      return { success: false, message };
    }
  },

  async logout() {
    const refreshToken = localStorage.getItem("pawnest_refresh_token");
    try {
      await api.post("/auth/logout", { refreshToken });
    } catch {
      // ignore network errors on logout
    }
    localStorage.removeItem("pawnest_access_token");
    localStorage.removeItem("pawnest_refresh_token");
    localStorage.removeItem("pawnest_user");
    set({ user: null, isAuthenticated: false });
  },

  setUser(user) {
    localStorage.setItem("pawnest_user", JSON.stringify(user));
    set({ user });
  },

  clearError() {
    set({ error: null });
  },
}));
