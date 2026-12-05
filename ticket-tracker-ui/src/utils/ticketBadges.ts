import type { TicketPriority, TicketStatus } from '../types/ticket';

export const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: 'Open', label: 'Open' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'Resolved', label: 'Resolved' },
  { value: 'Closed', label: 'Closed' },
];

export const PRIORITY_OPTIONS: { value: TicketPriority; label: string }[] = [
  { value: 'Low', label: 'Low' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'High' },
  { value: 'Critical', label: 'Critical' },
];

export function getStatusLabel(status: TicketStatus): string {
  return STATUS_OPTIONS.find((opt) => opt.value === status)?.label ?? status;
}

export function getStatusBadgeClasses(status: TicketStatus): string {
  switch (status) {
    case 'Open':
      return 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20';
    case 'InProgress':
      return 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20';
    case 'Resolved':
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20';
    case 'Closed':
      return 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20';
  }
}

export function getPriorityBadgeClasses(priority: TicketPriority): string {
  switch (priority) {
    case 'Critical':
      return 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20';
    case 'High':
      return 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20';
    case 'Medium':
      return 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20';
    case 'Low':
      return 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20';
  }
}