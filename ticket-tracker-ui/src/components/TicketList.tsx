import type { Ticket, TicketStatus } from '../types/ticket';
import {
  getPriorityBadgeClasses,
  getStatusBadgeClasses,
  getStatusLabel,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
} from '../utils/ticketBadges';

interface TicketListProps {
  tickets: Ticket[];
  isLoading: boolean;
  busyTicketId: number | null;
  onEdit: (ticket: Ticket) => void;
  onDelete: (ticket: Ticket) => void;
  onStatusChange: (ticketId: number, status: TicketStatus) => void;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TicketList({
  tickets,
  isLoading,
  busyTicketId,
  onEdit,
  onDelete,
  onStatusChange,
}: TicketListProps) {
  const ticketItems = Array.isArray(tickets) ? tickets : [];

  if (isLoading && ticketItems.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <p className="text-sm font-medium text-slate-600">Loading support tickets...</p>
      </div>
    );
  }

  if (!isLoading && ticketItems.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <p className="text-sm font-semibold text-slate-800">No tickets match your criteria</p>
        <p className="mt-1 text-xs text-slate-500">
          Try clearing your filters or create a new support ticket.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">
                Ticket
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                Priority
              </th>
              <th scope="col" className="px-4 py-3">
                Assignee
              </th>
              <th scope="col" className="px-4 py-3">
                Created
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {ticketItems.map((ticket) => {
              const isRowBusy = busyTicketId === ticket.id;
              const priorityLabel =
                PRIORITY_OPTIONS.find((p) => p.value === ticket.priority)?.label ?? ticket.priority;

              return (
                <tr key={ticket.id} className="transition hover:bg-slate-50/80">
                  <td className="max-w-md px-4 py-3.5 align-top">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-xs text-slate-400">#{ticket.id}</span>
                      <span className="font-medium text-slate-900">{ticket.title}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                      {ticket.description}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <div className="flex flex-col gap-1.5">
                      <span
                        className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClasses(ticket.status)}`}
                      >
                        {getStatusLabel(ticket.status)}
                      </span>
                      <select
                        aria-label={`Change status for ticket ${ticket.id}`}
                        value={ticket.status}
                        disabled={isRowBusy}
                        onChange={(e) => onStatusChange(ticket.id, e.target.value as TicketStatus)}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-slate-900 focus:outline-none disabled:opacity-50"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getPriorityBadgeClasses(ticket.priority)}`}
                    >
                      {priorityLabel}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap text-xs text-slate-600">
                    {ticket.assignee?.trim() ? (
                      ticket.assignee
                    ) : (
                      <span className="italic text-slate-400">Unassigned</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap text-xs text-slate-500">
                    {formatDate(ticket.createdAt)}
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => onEdit(ticket)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => onDelete(ticket)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                      >
                        {isRowBusy ? 'Working...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}