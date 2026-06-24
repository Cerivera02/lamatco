import { SelectField } from '@/components/ui/SelectField';
import type { PaginationMeta } from '@/shared/types/pagination';
import { PAGE_SIZE_OPTIONS } from '@/shared/types/pagination';
import { useMemo } from 'react';

const PAGE_SIZE_SELECT_OPTIONS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: String(size),
}));

interface DataTablePaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
  isDisabled?: boolean;
}

export function DataTablePagination({
  pagination,
  onPageChange,
  onPageSizeChange,
  isDisabled = false,
}: DataTablePaginationProps) {
  const { page, limit, total, totalPages } = pagination;
  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = total === 0 ? 0 : Math.min(page * limit, total);
  const selectedPageSize = useMemo(
    () => PAGE_SIZE_SELECT_OPTIONS.find((option) => option.value === String(limit)) ?? null,
    [limit],
  );

  return (
    <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-table-head px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        {total === 0
          ? 'Sin registros'
          : `Mostrando ${rangeStart}–${rangeEnd} de ${total}`}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          Filas
          <div className="w-[4.5rem]">
            <SelectField
              inputId="table-page-size"
              options={PAGE_SIZE_SELECT_OPTIONS}
              value={selectedPageSize}
              onChange={(option) => {
                if (option) onPageSizeChange(Number(option.value));
              }}
              isDisabled={isDisabled}
              isSearchable={false}
              isClearable={false}
              menuPortal={false}
              size="compact"
            />
          </div>
        </label>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="rounded-[8px] border border-border bg-white px-3 py-1.5 text-sm font-medium text-[var(--brand-text)] transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDisabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Página anterior"
          >
            Anterior
          </button>
          <span className="min-w-[5rem] px-2 text-center text-sm text-muted">
            {totalPages === 0 ? '0 / 0' : `${page} / ${totalPages}`}
          </span>
          <button
            type="button"
            className="rounded-[8px] border border-border bg-white px-3 py-1.5 text-sm font-medium text-[var(--brand-text)] transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDisabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Página siguiente"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
