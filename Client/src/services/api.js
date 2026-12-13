import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export function getServerImage(path) {
  if (!path) return "";
  const raw = typeof path === "string" ? path : path.url || "";
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  const base = import.meta.env.VITE_IMAGE_URL || "http://localhost:5000";
  return `${base}${raw.startsWith("/") ? "" : "/"}${raw}`;
}

export default API;