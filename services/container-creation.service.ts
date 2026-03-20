import { apiClient } from '@/lib/api-client';

export interface ContainerItem {
  clientName: string;
  slug: string;
  port: number;
  templateId: string;
  innodbBufferPoolSize: string;
  memoryLimit: string;
  mysqlRootPassword: string;
}

export interface CreateBatchDto {
  serverId: string;
  containers: ContainerItem[];
  notifyEmail?: string;
  createdBy: string;
}

export interface ContainerCreationJob {
  id: string;
  serverId: string;
  totalContainers: number;
  createdCount: number;
  failedCount: number;
  skippedCount: number;
  status: string;
  progress: number;
  notifyEmail?: string;
  emailSent: boolean;
  startedAt?: string;
  completedAt?: string;
  createdBy: string;
  createdAt: string;
  server?: any;
  containers?: any[];
  logs?: any[];
}

export interface MariaDBContainer {
  id: string;
  serverId: string;
  jobId?: string;
  templateId: string;
  clientName: string;
  slug: string;
  port: number;
  containerName: string;
  volumeName: string;
  networkName: string;
  innodbBufferPoolSize: string;
  memoryLimit: string;
  mysqlRootPassword: string;
  mysqlDatabase: string;
  mysqlUser: string;
  mysqlPassword: string;
  status: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  server?: any;
  template?: any;
  job?: any;
}

export const containerCreationService = {
  async createBatch(data: CreateBatchDto): Promise<ContainerCreationJob> {
    const response = await apiClient.post('/api/container-creation/batch', data);
    return response.data;
  },

  async getJobs(serverId?: string): Promise<ContainerCreationJob[]> {
    const params = serverId ? { serverId } : {};
    const response = await apiClient.get('/api/container-creation/jobs', { params });
    return response.data;
  },

  async getJob(id: string): Promise<ContainerCreationJob> {
    const response = await apiClient.get(`/api/container-creation/jobs/${id}`);
    return response.data;
  },

  async getJobLogs(id: string): Promise<any[]> {
    const response = await apiClient.get(`/api/container-creation/jobs/${id}/logs`);
    return response.data;
  },

  async cancelJob(id: string): Promise<ContainerCreationJob> {
    const response = await apiClient.delete(`/api/container-creation/jobs/${id}`);
    return response.data;
  },

  async getContainers(serverId?: string): Promise<MariaDBContainer[]> {
    const params = serverId ? { serverId } : {};
    const response = await apiClient.get('/api/container-creation/containers', { params });
    return response.data;
  },

  async syncContainers(serverId: string): Promise<any> {
    const response = await apiClient.post(`/api/container-creation/sync/${serverId}`);
    return response.data;
  },

  calculateContainerMemory(innodbMemory: string): string {
    const parseMemory = (memStr: string): number => {
      const cleaned = memStr.trim().toUpperCase();
      const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*([GMK])?$/);
      
      if (!match) return 0;
      
      const value = parseFloat(match[1]);
      const unit = match[2] || 'M';
      
      switch (unit) {
        case 'G': return value * 1024 * 1024 * 1024;
        case 'M': return value * 1024 * 1024;
        case 'K': return value * 1024;
        default: return value;
      }
    };

    const formatMemory = (bytes: number): string => {
      const mb = 1024 * 1024;
      let mbValue = Math.ceil(bytes / mb);
      
      if (mbValue >= 1024) {
        const gbValue = Math.ceil(mbValue / 1024);
        return `${gbValue}g`;
      }
      
      return `${mbValue}m`;
    };

    const bytes = parseMemory(innodbMemory);
    const withMargin = Math.ceil(bytes * 1.3);
    return formatMemory(withMargin);
  },
};
