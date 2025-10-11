import axios, { AxiosInstance } from 'axios';
import type {
  Member,
  Project,
  Payout,
  Transaction,
  DashboardSummary,
  CreateProjectData,
  GeneratePayoutData,
} from '@/types';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // For session authentication
    });
  }

  // Dashboard
  async getDashboardSummary(): Promise<DashboardSummary> {
    const response = await this.client.get('/dashboard/summary/');
    return response.data;
  }

  // Members
  async getMembers(): Promise<Member[]> {
    const response = await this.client.get('/members/');
    return response.data.results || response.data;
  }

  async getMember(id: number): Promise<Member> {
    const response = await this.client.get(`/members/${id}/`);
    return response.data;
  }

  async getMemberProfile(id: number): Promise<any> {
    const response = await this.client.get(`/members/${id}/profile/`);
    return response.data;
  }

  async createMember(data: Partial<Member>): Promise<Member> {
    const response = await this.client.post('/members/', data);
    return response.data;
  }

  async updateMember(id: number, data: Partial<Member>): Promise<Member> {
    const response = await this.client.patch(`/members/${id}/`, data);
    return response.data;
  }

  async deleteMember(id: number): Promise<void> {
    await this.client.delete(`/members/${id}/`);
  }

  // Projects
  async getProjects(params?: { status?: string; period?: string }): Promise<Project[]> {
    const response = await this.client.get('/projects/', { params });
    return response.data.results || response.data;
  }

  async getProject(id: number): Promise<Project> {
    const response = await this.client.get(`/projects/${id}/`);
    return response.data;
  }

  async createProject(data: CreateProjectData): Promise<Project> {
    const response = await this.client.post('/projects/', data);
    return response.data;
  }

  async updateProject(id: number, data: Partial<Project>): Promise<Project> {
    const response = await this.client.patch(`/projects/${id}/`, data);
    return response.data;
  }

  async deleteProject(id: number): Promise<void> {
    await this.client.delete(`/projects/${id}/`);
  }

  async generatePayout(projectId: number, data: GeneratePayoutData): Promise<Payout> {
    const response = await this.client.post(
      `/projects/${projectId}/generate_payout/`,
      data
    );
    return response.data;
  }

  // Payouts
  async getPayouts(): Promise<Payout[]> {
    const response = await this.client.get('/payouts/');
    return response.data.results || response.data;
  }

  async getPayout(id: number): Promise<Payout> {
    const response = await this.client.get(`/payouts/${id}/`);
    return response.data;
  }

  async exportPayout(id: number, format: 'pdf' | 'xlsx' = 'pdf'): Promise<any> {
    const response = await this.client.get(`/payouts/${id}/export/`, {
      params: { format },
    });
    return response.data;
  }

  // Transactions
  async getTransactions(params?: { type?: 'in' | 'out' }): Promise<Transaction[]> {
    const response = await this.client.get('/transactions/', { params });
    return response.data.results || response.data;
  }

  async createTransaction(data: Partial<Transaction>): Promise<Transaction> {
    const response = await this.client.post('/transactions/', data);
    return response.data;
  }

  async updateTransaction(id: number, data: Partial<Transaction>): Promise<Transaction> {
    const response = await this.client.patch(`/transactions/${id}/`, data);
    return response.data;
  }

  async deleteTransaction(id: number): Promise<void> {
    await this.client.delete(`/transactions/${id}/`);
  }
}

export const api = new ApiClient();
