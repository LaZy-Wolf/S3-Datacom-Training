import { useSearchParams } from "react-router-dom";

const FILTER_KEYS = ["type", "account", "category", "from", "to", "search"];

export const TRANSACTIONS_PER_PAGE = 50;

export default function useTransactionFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? ""]));
  const page = Math.max(1, Number.parseInt(searchParams.get("page"), 10) || 1);
  const hasActiveFilters = FILTER_KEYS.some((key) => filters[key]);

  const apiQuery = {
    transaction_type: filters.type,
    account_id: filters.account,
    category: filters.category,
    date_from: filters.from,
    date_to: filters.to,
    search: filters.search,
    limit: TRANSACTIONS_PER_PAGE,
    offset: (page - 1) * TRANSACTIONS_PER_PAGE,
  };

  function updateFilters(changes) {
    setSearchParams(
      (currentParams) => {
        const nextParams = new URLSearchParams(currentParams);
        for (const [key, value] of Object.entries(changes)) {
          if (value) nextParams.set(key, value);
          else nextParams.delete(key);
        }
        nextParams.delete("page");
        return nextParams;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  function goToPage(pageNumber) {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      if (pageNumber > 1) nextParams.set("page", String(pageNumber));
      else nextParams.delete("page");
      return nextParams;
    });
  }

  return {
    filters,
    page,
    apiQuery,
    queryKey: searchParams.toString(),
    hasActiveFilters,
    updateFilters,
    clearFilters,
    goToPage,
  };
}
