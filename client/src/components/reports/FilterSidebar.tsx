import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { SECTORS, SUB_SECTORS, AUTHORS, YEARS, REPORT_TYPES } from "@/lib/constants";

interface FilterSidebarProps {
  filters: {
    sectors: string[];
    subSectors: string[];
    authors: string[];
    years: number[];
    reportTypes: string[];
  };
  onFilterChange: (filters: FilterSidebarProps["filters"]) => void;
  onReset: () => void;
}

function FilterSection({
  title,
  items,
  selected,
  onToggle,
  defaultVisible = 6,
}: {
  title: string;
  items: readonly (string | number)[];
  selected: (string | number)[];
  onToggle: (item: string | number) => void;
  defaultVisible?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const visibleItems = expanded ? items : items.slice(0, defaultVisible);
  const hiddenCount = items.length - defaultVisible;

  return (
    <div className="border-b border-border/40 pb-5 pt-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      <div className="space-y-2">
        {visibleItems.map((item) => (
          <label
            key={String(item)}
            className="flex cursor-pointer items-center gap-2.5 rounded-sm py-0.5 text-sm text-foreground"
            data-testid={`filter-${title.toLowerCase()}-${String(item).toLowerCase().replace(/\s+/g, "-")}`}
          >
            <Checkbox
              checked={selected.includes(item)}
              onCheckedChange={() => onToggle(item)}
              className="h-3.5 w-3.5"
            />
            <span className="leading-tight">{item}</span>
          </label>
        ))}
      </div>
      {hiddenCount > 0 && !expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="mt-2 text-xs font-medium text-primary transition-colors hover:text-primary/80"
          data-testid={`button-expand-${title.toLowerCase()}`}
        >
          +{hiddenCount} more
        </button>
      )}
      {expanded && hiddenCount > 0 && (
        <button
          onClick={() => setExpanded(false)}
          className="mt-2 text-xs font-medium text-primary transition-colors hover:text-primary/80"
          data-testid={`button-collapse-${title.toLowerCase()}`}
        >
          Show less
        </button>
      )}
    </div>
  );
}

export default function FilterSidebar({ filters, onFilterChange, onReset }: FilterSidebarProps) {
  const toggleFilter = <T extends string | number>(
    key: keyof typeof filters,
    item: T
  ) => {
    const current = filters[key] as T[];
    const updated = current.includes(item)
      ? current.filter((i) => i !== item)
      : [...current, item];
    onFilterChange({ ...filters, [key]: updated });
  };

  const hasActiveFilters =
    filters.sectors.length > 0 ||
    filters.subSectors.length > 0 ||
    filters.authors.length > 0 ||
    filters.years.length > 0 ||
    filters.reportTypes.length > 0;

  return (
    <aside
      className="w-full shrink-0 lg:w-64 lg:sticky lg:top-20 lg:h-[calc(100vh-5rem)] lg:overflow-y-auto"
      data-testid="filter-sidebar"
    >
      <div className="flex items-center justify-between gap-2 pb-2">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
            data-testid="button-reset-filters"
          >
            Reset
          </button>
        )}
      </div>

      <FilterSection
        title="Sector"
        items={SECTORS}
        selected={filters.sectors}
        onToggle={(item) => toggleFilter("sectors", item as string)}
      />
      <FilterSection
        title="Sub-sectors"
        items={SUB_SECTORS}
        selected={filters.subSectors}
        onToggle={(item) => toggleFilter("subSectors", item as string)}
        defaultVisible={6}
      />
      <FilterSection
        title="Authors"
        items={AUTHORS}
        selected={filters.authors}
        onToggle={(item) => toggleFilter("authors", item as string)}
      />
      <FilterSection
        title="Year"
        items={YEARS}
        selected={filters.years}
        onToggle={(item) => toggleFilter("years", item as number)}
      />
      <FilterSection
        title="Report Type"
        items={REPORT_TYPES}
        selected={filters.reportTypes}
        onToggle={(item) => toggleFilter("reportTypes", item as string)}
      />
    </aside>
  );
}
