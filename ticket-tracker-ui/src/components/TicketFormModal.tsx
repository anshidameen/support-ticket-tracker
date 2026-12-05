import { useEffect, useState } from 'react';
import type {
  CreateTicketRequest,
  Ticket,
  TicketPriority,
  TicketStatus,
  UpdateTicketRequest,
} from '../types/ticket';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../utils/ticketBadges';

interface TicketFormModalProps {
  isOpen: boolean;
  ticket?: Ticket | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (payload: CreateTicketRequest) => Promise<void>;
  onUpdate: (id: number, payload: UpdateTicketRequest) => Promise<void>;
}

export function TicketFormModal({
  isOpen,
  ticket,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: TicketFormModalProps) {
  const isEditing = Boolean(ticket);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [status, setStatus] = useState<TicketStatus>('Open');
  const [assignee, setAssignee] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (ticket) {
      setTitle(ticket.title);
      setDescription(ticket.description);
      setPriority(ticket.priority);
      setStatus(ticket.status);
      setAssignee(ticket.assignee ?? '');
    } else {
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setStatus('Open');
      setAssignee('');
    }
    setFormError(null);
  }, [isOpen, ticket]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedAssignee = assignee.trim();

    if (!trimmedTitle) {
      setFormError('Title is required.');
      return;
    }

    if (!trimmedDescription) {
      setFormError('Description is required.');
      return;
    }

    setFormError(null);

    try {
      if (ticket) {
        await onUpdate(ticket.id, {
          title: trimmedTitle,
          description: trimmedDescription,
          priority,
          status,
          assignee: trimmedAssignee || null,
        });
      } else {
        await onCreate({
          title: trimmedTitle,
          description: trimmedDescription,
          priority,
          assignee: trimmedAssignee || undefined,
        });
      }
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save ticket.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <h2 id="ticket-modal-title" className="text-lg font-semibold text-slate-900">
            {isEditing ? `Edit Ticket #${ticket?.id}` : 'Create Support Ticket'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg px-2 py-1 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="ticket-title" className="mb-1 block text-xs font-medium text-slate-700">
              Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="ticket-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short summary of the issue"
              disabled={isSubmitting}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="ticket-description"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="ticket-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Steps to reproduce, impact, or context..."
              disabled={isSubmitting}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none disabled:bg-slate-50"
            />
          </div>

          <div className={`grid grid-cols-1 gap-3 ${isEditing ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            {isEditing && (
              <div>
                <label
                  htmlFor="ticket-form-status"
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Status
                </label>
                <select
                  id="ticket-form-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TicketStatus)}
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none disabled:bg-slate-50"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="ticket-form-priority"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Priority
              </label>
              <select
                id="ticket-form-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none disabled:bg-slate-50"
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-assignee"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Assignee
              </label>
              <input
                id="ticket-assignee"
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Unassigned"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none disabled:bg-slate-50"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}