export type TicketStatus = 'Open' | 'InProgress' | 'Resolved' | 'Closed';

export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
  assignee?: string;
}

export interface UpdateTicketRequest {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignee?: string | null;
}

export interface TicketFilterParams {
  search?: string;
  status?: TicketStatus | '';
  priority?: TicketPriority | '';
}