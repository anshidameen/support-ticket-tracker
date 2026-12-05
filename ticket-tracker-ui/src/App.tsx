import { useCallback, useEffect, useMemo, useState } from 'react';
import { ticketsApi } from './api/ticketsApi';
import { TicketFilters } from './components/TicketFilters';
import { TicketFormModal } from './components/TicketFormModal';
import { TicketList } from './components/TicketList';
import type {
  CreateTicketRequest,
  Ticket,
  TicketFilterParams,
  TicketStatus,
  UpdateTicketRequest,
} from './types/ticket';

const INITIAL_FILTERS: TicketFilterParams = {
  search: '',
  status: '',
  priority: '',
};

export function App() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filters, setFilters] = useState<TicketFilterParams>(INITIAL_FILTERS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [busyTicketId, setBusyTicketId] = useState<number | null>(null);

  const loadTickets = useCallback(async (activeFilters: TicketFilterParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await ticketsApi.getAll(activeFilters);
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTickets(filters);
    }, 200);

    return () => window.clearTimeout(timer);
  }, [filters, loadTickets]);

  const summaryCounts = useMemo(() => {
    const list = Array.isArray(tickets) ? tickets : [];
    return {
      total: list.length,
      open: list.filter((t) => t.status === 'Open').length,
      inProgress: list.filter((t) => t.status === 'InProgress').length,
      resolved: list.filter((t) => t.status === 'Resolved').length,
    };
  }, [tickets]);

  function openCreateModal() {
    setEditingTicket(null);
    setIsModalOpen(true);
  }

  function openEditModal(ticket: Ticket) {
    setEditingTicket(ticket);
    setIsModalOpen(true);
  }

  function closeModal() {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingTicket(null);
  }

  async function handleCreateTicket(payload: CreateTicketRequest) {
    setIsSubmitting(true);
    try {
      await ticketsApi.create(payload);
      await loadTickets(filters);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateTicket(id: number, payload: UpdateTicketRequest) {
    setIsSubmitting(true);
    try {
      await ticketsApi.update(id, payload);
      await loadTickets(filters);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(ticketId: number, status: TicketStatus) {
    setBusyTicketId(ticketId);
    setError(null);
    try {
      await ticketsApi.update(ticketId, { status });
      await loadTickets(filters);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ticket status.');
    } finally {
      setBusyTicketId(null);
    }
  }

  async function handleDeleteTicket(ticket: Ticket) {
    const confirmed = window.confirm(`Delete ticket #${ticket.id} ("${ticket.title}")?`);
    if (!confirmed) return;

    setBusyTicketId(ticket.id);
    setError(null);
    try {
      await ticketsApi.remove(ticket.id);
      await loadTickets(filters);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete ticket.');
    } finally {
      setBusyTicketId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Support Ticket Tracker
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track, filter, and resolve incoming customer and internal issues.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadTickets(filters)}
              disabled={isLoading}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              + New Ticket
            </button>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Total Shown</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">{summaryCounts.total}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Open</p>
            <p className="mt-1 text-xl font-semibold text-sky-700">{summaryCounts.open}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">In Progress</p>
            <p className="mt-1 text-xl font-semibold text-amber-700">{summaryCounts.inProgress}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Resolved</p>
            <p className="mt-1 text-xl font-semibold text-emerald-700">{summaryCounts.resolved}</p>
          </div>
        </section>

        <section className="mt-6">
          <TicketFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(INITIAL_FILTERS)}
          />
        </section>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadTickets(filters)}
              className="ml-4 font-medium underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}

        <section className="mt-6">
          <TicketList
            tickets={tickets}
            isLoading={isLoading}
            busyTicketId={busyTicketId}
            onEdit={openEditModal}
            onDelete={(ticket) => void handleDeleteTicket(ticket)}
            onStatusChange={(id, status) => void handleStatusChange(id, status)}
          />
        </section>
      </div>

      <TicketFormModal
        isOpen={isModalOpen}
        ticket={editingTicket}
        isSubmitting={isSubmitting}
        onClose={closeModal}
        onCreate={handleCreateTicket}
        onUpdate={handleUpdateTicket}
      />
    </div>
  );
}

export default App;