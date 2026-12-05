import type { TicketFilterParams, TicketPriority, TicketStatus } from '../types/ticket';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/ticketBadges';

interface TicketFiltersProps {
  filters: TicketFilterParams;
  onChange: (nextFilters: TicketFilterParams) => void;
  onReset: () => void;
}

export function TicketFilters({ filters, onChange, onReset }: TicketFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.search?.trim() || filters.status || filters.priority,
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="ticket-search" className="mb-1 block text-xs font-medium text-slate-600">
            Search
          </label>
          <input
            id="ticket-search"
            type="search"
            value={filters.search ?? ''}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by title, description, or assignee..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="ticket-status" className="mb-1 block text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="ticket-status"
            value={filters.status ?? ''}
            onChange={(e) =>
              onChange({ ...filters, status: (e.target.value || '') as TicketStatus | '' })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ticket-priority" className="mb-1 block text-xs font-medium text-slate-600">
            Priority
          </label>
          <select
            id="ticket-priority"
            value={filters.priority ?? ''}
            onChange={(e) =>
              onChange({ ...filters, priority: (e.target.value || '') as TicketPriority | '' })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">All priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex justify-end border-t border-slate-100 pt-2.5">
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-slate-600 transition hover:text-slate-900"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}