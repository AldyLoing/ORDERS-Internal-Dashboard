export interface Member {
  id: number;
  name: string;
  email?: string;
  roles: string[];
  badges: string[];
  avatar?: string;
  total_earnings: number;
  project_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: number;
  member: {
    id: number;
    name: string;
    email?: string;
    avatar?: string;
  };
  role: string;
  weight: number;
}

export interface Project {
  id: number;
  title: string;
  client: string;
  value_total: number;
  currency: string;
  status: 'draft' | 'running' | 'done' | 'cancelled';
  deadline?: string;
  period: string;
  notes: string;
  description?: string;
  attachments: string[];
  members: ProjectMember[];
  created_by?: {
    id: number;
    name: string;
  };
  total_paid: number;
  created_at: string;
  updated_at: string;
}

export interface PayoutLine {
  id: number;
  member?: {
    id: number;
    name: string;
    email?: string;
  };
  amount: number;
  weight: number;
  is_kas_orders: boolean;
}

export interface Payout {
  id: number;
  project: Project;
  total_amount: number;
  fee_percent: number;
  fee_amount: number;
  net_amount: number;
  notes: string;
  lines: PayoutLine[];
  created_by?: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface Transaction {
  id: number;
  transaction_type: 'in' | 'out';
  amount: number;
  source: string;
  description: string;
  reference: string;
  payout?: number;
  created_by?: {
    id: number;
    name: string;
  };
  created_at: string;
}

export interface DashboardSummary {
  kas_balance: number;
  active_projects: number;
  total_revenue_ytd: number;
  total_projects_ytd: number;
  top_contributors: Array<{
    id: number;
    name: string;
    total_earned: number;
    project_count: number;
  }>;
  recent_payouts: Payout[];
}

export interface CreateProjectData {
  title: string;
  client: string;
  value_total: number;
  currency?: string;
  status?: string;
  deadline?: string;
  period?: string;
  notes?: string;
  attachments?: string[];
  members?: Array<{
    member_id: number;
    role: string;
    weight: number;
  }>;
}

export interface GeneratePayoutData {
  total_amount: number;
  fee_percent?: number;
  notes?: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  event_type: 'meeting' | 'workshop' | 'discussion' | 'deadline' | 'presentation' | 'review' | 'other';
  start_datetime: string;
  end_datetime: string;
  location: string;
  participants: Array<{
    id: number;
    name: string;
    email?: string;
    avatar?: string;
  }>;
  project?: number;
  project_title?: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  has_minutes: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  title: string;
  description?: string;
  event_type: string;
  start_datetime: string;
  end_datetime: string;
  location?: string;
  participant_ids?: number[];
  project?: number;
  status?: string;
}

export interface Minutes {
  id: number;
  event: Event;
  attendees: Array<{
    id: number;
    name: string;
    email?: string;
    avatar?: string;
  }>;
  absent: Array<{
    id: number;
    name: string;
    email?: string;
    avatar?: string;
  }>;
  agenda: string;
  discussion: string;
  decisions: string;
  action_items: Array<{
    task: string;
    assignee: string;
    deadline: string;
    status: 'pending' | 'in_progress' | 'completed';
  }>;
  next_meeting_date?: string;
  next_meeting_agenda?: string;
  attachments: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateMinutesData {
  event_id: number;
  attendee_ids?: number[];
  absent_ids?: number[];
  agenda: string;
  discussion: string;
  decisions?: string;
  action_items?: Array<{
    task: string;
    assignee: string;
    deadline: string;
    status: string;
  }>;
  next_meeting_date?: string;
  next_meeting_agenda?: string;
  attachments?: string[];
}
