import { apiClient } from '../api-client';

export interface DatabaseServer {
  id: string;
  name: string;
  engine: string;
  host: string;
  port: number;
  status: string;
  monitoringEnabled: boolean;
  backupEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Database {
  id: string;
  serverId: string;
  databaseName: string;
  status: 'active' | 'inactive';
  healthStatus: 'healthy' | 'warning' | 'critical' | 'unknown';
  priority: 'low' | 'normal' | 'high' | 'critical';
  lastBackupAt: string | null;
  lastHealthCheckAt: string | null;
  sizeBytes: number | null;
  tableCount: number | null;
  tags: string[];
  monitoringEnabled: boolean;
  server?: {
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Database Servers
export const getDatabaseServers = async (params?: Record<string, unknown>): Promise<PaginatedResponse<DatabaseServer>> => {
  const response = await apiClient.get('/database-servers', { params });
  return response.data;
};

export const getDatabaseServer = async (id: string): Promise<DatabaseServer> => {
  const response = await apiClient.get(`/database-servers/${id}`);
  return response.data;
};

export const createDatabaseServer = async (data: Partial<DatabaseServer>): Promise<DatabaseServer> => {
  const response = await apiClient.post('/database-servers', data);
  return response.data;
};

export const updateDatabaseServer = async (id: string, data: Partial<DatabaseServer>): Promise<DatabaseServer> => {
  const response = await apiClient.patch(`/database-servers/${id}`, data);
  return response.data;
};

export const deleteDatabaseServer = async (id: string): Promise<void> => {
  await apiClient.delete(`/database-servers/${id}`);
};

export const testDatabaseServerConnection = async (id: string) => {
  const response = await apiClient.post(`/database-servers/${id}/test-connection`);
  return response.data;
};

// Databases
export const getDatabases = async (params?: Record<string, unknown>): Promise<PaginatedResponse<Database>> => {
  const response = await apiClient.get('/databases', { params });
  return response.data;
};

export const getDatabase = async (id: string): Promise<Database> => {
  const response = await apiClient.get(`/databases/${id}`);
  return response.data;
};

export const getDatabaseStatistics = async (serverId?: string) => {
  const response = await apiClient.get('/databases/statistics', {
    params: { serverId },
  });
  return response.data;
};

export const updateDatabasesBulk = async (ids: string[], data: Partial<Database>) => {
  const response = await apiClient.patch('/databases/bulk-update', { ids, ...data });
  return response.data;
};

// Sync
export const syncDatabases = async () => {
  const response = await apiClient.post('/database-sync/sync');
  return response.data;
};
