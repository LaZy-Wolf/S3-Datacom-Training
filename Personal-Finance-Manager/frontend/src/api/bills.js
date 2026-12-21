import { apiRequest } from "./client.js";

export const BILLS_CHANGED_EVENT = "kosh:bills-changed";

export function announceBillsChanged() {
  window.dispatchEvent(new Event(BILLS_CHANGED_EVENT));
}

async function changeBills(path, options) {
  const result = await apiRequest(path, options);
  announceBillsChanged();
  return result;
}

export function fetchBills(status = "all") {
  return apiRequest("/bills", { query: { status } });
}

export function fetchBillReminders(withinDays = 7) {
  return apiRequest("/bills/reminders", { query: { within_days: withinDays } });
}

export function createBill(bill) {
  return changeBills("/bills", { method: "POST", body: bill });
}

export function updateBill(billId, changes) {
  return changeBills(`/bills/${billId}`, { method: "PATCH", body: changes });
}

export function deleteBill(billId) {
  return changeBills(`/bills/${billId}`, { method: "DELETE" });
}

export function payBill(billId, payment) {
  return changeBills(`/bills/${billId}/pay`, { method: "POST", body: payment });
}
