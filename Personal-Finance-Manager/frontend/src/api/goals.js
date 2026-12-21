import { apiRequest } from "./client.js";

export function fetchGoals() {
  return apiRequest("/goals");
}

export function createGoal(goal) {
  return apiRequest("/goals", { method: "POST", body: goal });
}

export function updateGoal(goalId, changes) {
  return apiRequest(`/goals/${goalId}`, { method: "PATCH", body: changes });
}

export function deleteGoal(goalId) {
  return apiRequest(`/goals/${goalId}`, { method: "DELETE" });
}
