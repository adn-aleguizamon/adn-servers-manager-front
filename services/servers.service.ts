import { apiClient } from '@/lib/api-client';

export interface Server {
  id: string;
  name: string;
  description?: string;
  type: string;
  ipAddress: string;
  agentPort?: number;
  agentApiKey?: string;
  sshPort?: number;
  sshUser?: string;
  dockerDataPath?: string;
  templatePath?: string;
  metadata?: any;
  status: string;
  lastPingAt?: string;
  enabled: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServerDto {
  name: string;
  description?: string;
  type: string;
  ipAddress: string;
  agentPort?: number;
  agentApiKey?: string;
  sshPort?: number;
  sshUser?: string;
  dockerDataPath?: string;
  templatePath?: string;
  metadata?: any;
  status?: string;
  enabled?: boolean;
  createdBy: string;
}

export const serversService = {
  async getAll(type?: string): Promise<Server[]> {
    const params = type ? { type } : {};
    const response = await apiClient.get('/api/servers', { params });
    return response.data;
  },

  async getOne(id: string): Promise<Server> {
    const response = await apiClient.get(`/api/servers/${id}`);
    return response.data;
  },

  async create(data: CreateServerDto): Promise<Server> {
    const response = await apiClient.post('/api/servers', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateServerDto>): Promise<Server> {
    const response = await apiClient.patch(`/api/servers/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/servers/${id}`);
  },

  async ping(id: string): Promise<{ success: boolean; latency?: number; error?: string }> {
    const response = await apiClient.post(`/api/servers/${id}/ping`);
    return response.data;
  },

  async syncContainers(id: string): Promise<{ success: boolean; containersFound: number; message: string }> {
    const response = await apiClient.post(`/api/servers/${id}/sync-containers`);
    return response.data;
  },
};
