import { announceBillsChanged } from "./bills.js";
import { apiRequest, downloadFile } from "./client.js";

export function fetchTransactions(filters = {}) {
  return apiRequest("/transactions", { query: filters });
}

export function createTransaction(transaction) {
  return apiRequest("/transactions", { method: "POST", body: transaction });
}

export async function deleteTransaction(transactionId) {
  await apiRequest(`/transactions/${transactionId}`, { method: "DELETE" });
  announceBillsChanged();
}

export function exportTransactions(filters = {}) {
  return downloadFile("/transactions/export", filters, "transactions.csv");
}
