import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../../constants/finance.js";
import FormField from "../FormField.jsx";

const SEARCH_DELAY_MILLISECONDS = 300;

const TYPE_OPTIONS = [
  { value: "", label: "All" },
  { value: "income", label: "Income" },
  { value: "expense", label: "Expense" },
];

const CATEGORY_GROUPS = [
  { type: "income", label: "Income", categories: INCOME_CATEGORIES },
  { type: "expense", label: "Expense", categories: EXPENSE_CATEGORIES },
];

function useDebouncedSearch(appliedSearch, onSearch) {
  const [searchText, setSearchText] = useState(appliedSearch);

  useEffect(() => {
    if (appliedSearch !== searchText.trim()) setSearchText(appliedSearch);
  }, [appliedSearch]);

  useEffect(() => {
    const trimmedSearch = searchText.trim();
    if (trimmedSearch === appliedSearch) return undefined;
    const timer = window.setTimeout(() => onSearch(trimmedSearch), SEARCH_DELAY_MILLISECONDS);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  return [searchText, setSearchText];
}

function CategoryOptions({ transactionType }) {
  const visibleGroups = CATEGORY_GROUPS.filter((group) => !transactionType || group.type === transactionType);

  if (visibleGroups.length === 1) {
    return visibleGroups[0].categories.map((category) => (
      <option key={category.value} value={category.value}>
        {category.label}
      </option>
    ));
  }

  return visibleGroups.map((group) => (
    <optgroup key={group.type} label={group.label}>
      {group.categories.map((category) => (
        <option key={category.value} value={category.value}>
          {category.label}
        </option>
      ))}
    </optgroup>
  ));
}

function categoryBelongsToType(category, transactionType) {
  const group = CATEGORY_GROUPS.find((candidate) => candidate.type === transactionType);
  return group.categories.some((candidate) => candidate.value === category);
}

export default function TransactionFilters({ filters, accounts, hasActiveFilters, onChange, onClear }) {
  const [searchText, setSearchText] = useDebouncedSearch(filters.search, (search) => onChange({ search }));

  function handleTypeChange(transactionType) {
    const keepsCategory = !transactionType || !filters.category || categoryBelongsToType(filters.category, transactionType);
    onChange({ type: transactionType, category: keepsCategory ? filters.category : "" });
  }

  function handleFieldChange(event) {
    onChange({ [event.target.name]: event.target.value });
  }

  return (
    <section className="glass transactions-filters" aria-label="Filter transactions">
      <div className="transactions-filters__bar">
        <div className="segmented" role="group" aria-label="Transaction type">
          {TYPE_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              className="segmented__option"
              aria-pressed={filters.type === option.value}
              onClick={() => handleTypeChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {hasActiveFilters && (
          <button type="button" className="button button--ghost button--small" onClick={onClear}>
            <X aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>

      <div className="transactions-filters__fields">
        <FormField
          type="search"
          label="Search"
          name="search"
          placeholder="Search descriptions"
          prefix={<Search />}
          autoComplete="off"
          className="transactions-filters__search"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <FormField as="select" label="Account" name="account" value={filters.account} onChange={handleFieldChange}>
          <option value="">All accounts</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </FormField>
        <FormField as="select" label="Category" name="category" value={filters.category} onChange={handleFieldChange}>
          <option value="">All categories</option>
          <CategoryOptions transactionType={filters.type} />
        </FormField>
        <FormField
          type="date"
          label="From"
          name="from"
          max={filters.to || undefined}
          value={filters.from}
          onChange={handleFieldChange}
        />
        <FormField
          type="date"
          label="To"
          name="to"
          min={filters.from || undefined}
          value={filters.to}
          onChange={handleFieldChange}
        />
      </div>
    </section>
  );
}
