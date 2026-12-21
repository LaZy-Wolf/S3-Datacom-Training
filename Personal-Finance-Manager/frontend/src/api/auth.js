import { apiRequest } from "./client.js";

export function registerUser(username, password) {
  return apiRequest("/auth/register", { method: "POST", body: { username, password } });
}

export function loginUser(username, password) {
  return apiRequest("/auth/login", { method: "POST", body: { username, password } });
}

export function fetchCurrentUser() {
  return apiRequest("/auth/me");
}
