import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getToken() {
  return localStorage.getItem("modimal_token") || localStorage.getItem("token") || "";
}

export function getSavedUser() {
  try {
    const raw = localStorage.getItem("modimal_user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  if (token) {
    localStorage.setItem("modimal_token", token);
    localStorage.setItem("token", token);
  }
  if (user) {
    const serialized = JSON.stringify(user);
    localStorage.setItem("modimal_user", serialized);
    localStorage.setItem("user", serialized);
  }
}

export function clearAuthSession() {
  localStorage.removeItem("modimal_token");
  localStorage.removeItem("token");
  localStorage.removeItem("modimal_user");
  localStorage.removeItem("user");
}

export async function fetchCurrentUser() {
  const token = getToken();
  if (!token) return null;

  try {
    const res = await axios.get(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const user = res.data?.data || res.data?.user || res.data;
    if (user) saveAuthSession(token, user);
    return user;
  } catch (err) {
    if (err.response?.status === 401) {
      clearAuthSession();
    }
    return null;
  }
}