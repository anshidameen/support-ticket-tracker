import type {
  CreateTicketRequest,
  Ticket,
  TicketFilterParams,
  UpdateTicketRequest,
} from '../types/ticket';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5041').replace(/\/+$/, '');
const TICKETS_ENDPOINT = `${API_BASE_URL}/api/tickets`;

interface PagedTicketsResponse {
  items?: unknown;
  data?: unknown;
  tickets?: unknown;
  results?: unknown;
  value?: unknown;
}

function normalizeTicketList(payload: unknown): Ticket[] {
  if (Array.isArray(payload)) {
    return payload as Ticket[];
  }
  if (payload && typeof payload === 'object') {
    const paged = payload as PagedTicketsResponse;
    if (Array.isArray(paged.items)) return paged.items as Ticket[];
    if (Array.isArray(paged.data)) return paged.data as Ticket[];
    if (Array.isArray(paged.tickets)) return paged.tickets as Ticket[];
    if (Array.isArray(paged.results)) return paged.results as Ticket[];
    if (Array.isArray(paged.value)) return paged.value as Ticket[];
  }
  return [];
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body?.message === 'string') {
        message = body.message;
      } else if (typeof body?.title === 'string') {
        message = body.title;
      }
    } catch {
      // Ignore non-JSON error bodies and keep default status message
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function buildQueryString(filters?: TicketFilterParams): string {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export const ticketsApi = {
  async getAll(filters?: TicketFilterParams): Promise<Ticket[]> {
    const res = await fetch(`${TICKETS_ENDPOINT}${buildQueryString(filters)}`);
    const raw = await handleResponse<Ticket[] | PagedTicketsResponse>(res);
    return normalizeTicketList(raw);
  },

  create(payload: CreateTicketRequest): Promise<Ticket> {
    return fetch(TICKETS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((res) => handleResponse<Ticket>(res));
  },

  update(id: number, payload: UpdateTicketRequest): Promise<Ticket> {
    return fetch(`${TICKETS_ENDPOINT}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((res) => handleResponse<Ticket>(res));
  },

  remove(id: number): Promise<void> {
    return fetch(`${TICKETS_ENDPOINT}/${id}`, {
      method: 'DELETE',
    }).then((res) => handleResponse<void>(res));
  },
};