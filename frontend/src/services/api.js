import axios from "axios";
import { clearDashboardCache } from "./dashboardCache.js";

const TOKEN_KEY = "crp_token";
const USER_KEY = "crp_user";

const baseURL = import.meta.env.VITE_API_URL || "";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  clearDashboardCache();
}

/** Auth */
export async function register(payload) {
  const { data } = await api.post("/api/auth/register", payload);
  return data;
}

export async function login(payload) {
  const { data } = await api.post("/api/auth/login", payload);
  return data;
}

/**
 * @param {string[]} interests
 * @param {{ includeDashboard?: boolean }} [opts] — when true, one response includes recs + top + trending
 */
export async function updateInterests(interests, opts = {}) {
  const params = {};
  if (opts.includeDashboard) {
    params.includeDashboard = "1";
    params.recLimit = opts.recLimit ?? 24;
    params.sectionLimit = opts.sectionLimit ?? 4;
  }
  const { data } = await api.patch("/api/auth/interests", { interests }, { params });
  return data;
}

/** Courses */
export async function fetchCourses(params = {}) {
  const { data } = await api.get("/api/courses", { params });
  return data;
}

export async function fetchTopRated(limit = 6) {
  const { data } = await api.get("/api/courses/top-rated", { params: { limit } });
  return data;
}

export async function fetchTrending(limit = 6) {
  const { data } = await api.get("/api/courses/trending", { params: { limit } });
  return data;
}

export async function createCourse(payload) {
  const { data } = await api.post("/api/courses", payload);
  return data;
}

/** Reviews */
export async function submitReview(payload) {
  const { data } = await api.post("/api/reviews", payload);
  return data;
}

export async function fetchMyReviewedCourseIds() {
  const { data } = await api.get("/api/reviews/mine");
  return data;
}

/** Recommendations */
export async function fetchRecommendations(userId, limit = 12) {
  const { data } = await api.get(`/api/recommendations/${userId}`, {
    params: { limit },
  });
  return data;
}
