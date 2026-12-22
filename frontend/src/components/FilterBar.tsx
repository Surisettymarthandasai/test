import type { CategoryFilter } from "../types";

const CATEGORIES: { value: CategoryFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "BREADS", label: "Breads" },
  { value: "PASTRIES", label: "Pastries" },
  { value: "CAKES", label: "Cakes" },
];

interface FilterBarProps {
  selectedCategory: CategoryFilter;
  searchQuery: string;
  onSelectCategory: (category: CategoryFilter) => void;
  onSearchChange: (query: string) => void;
}

export function FilterBar({
  selectedCategory,
  searchQuery,
  onSelectCategory,
  onSearchChange,
}: FilterBarProps) {
  return (
    <div className="filter-bar">
      <div className="category-tabs" role="tablist" aria-label="Menu categories">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category.value;
          return (
            <button
              key={category.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={isActive ? "tab-btn tab-btn--active" : "tab-btn"}
              onClick={() => onSelectCategory(category.value)}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      <div className="search-field">
        <label htmlFor="menu-search" className="sr-only">
          Search menu items
        </label>
        <input
          id="menu-search"
          type="search"
          className="input-control search-input"
          placeholder="Search loaves, croissants, cakes…"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          autoComplete="off"
        />
        {searchQuery.trim().length > 0 && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
