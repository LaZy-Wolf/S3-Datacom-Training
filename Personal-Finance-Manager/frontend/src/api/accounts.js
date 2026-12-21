import { apiRequest } from "./client.js";

export function fetchAccounts() {
  return apiRequest("/accounts");
}

export function createAccount(account) {
  return apiRequest("/accounts", { method: "POST", body: account });
}

export function updateAccount(accountId, changes) {
  return apiRequest(`/accounts/${accountId}`, { method: "PATCH", body: changes });
}

export function deleteAccount(accountId) {
  return apiRequest(`/accounts/${accountId}`, { method: "DELETE" });
}
