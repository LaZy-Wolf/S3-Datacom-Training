export const PAID_HISTORY_LIMIT = 10;

const GROUP_DEFINITIONS = [
  { status: "overdue", title: "Overdue" },
  { status: "due_soon", title: "Due this week" },
  { status: "upcoming", title: "Upcoming" },
  { status: "paid", title: "Paid", visibleLimit: PAID_HISTORY_LIMIT },
];

export function sumBillAmounts(bills) {
  return bills.reduce((total, bill) => total + Number(bill.amount), 0);
}

export function groupBillsByStatus(bills) {
  return GROUP_DEFINITIONS.map((group) => ({
    ...group,
    bills: bills.filter((bill) => bill.status === group.status),
  })).filter((group) => group.bills.length > 0);
}
