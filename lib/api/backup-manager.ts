import { apiClient } from '../api-client';

export interface DatabaseServer {
  id: string;
  name: string;
  engine: string;
  host: string;
  port: number;
  status: string;
  monitoringEnabled: boolean;
  monitoringMethod?: 'active' | 'passive';
  backupEnabled: boolean;
  apiKey?: string;
  totalDatabases?: number;
  lastBackupAt?: string | null;
  lastHealthCheckAt?: string | null;
  server?: {
    id: string;
    name: string;
  } | null;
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
    id: string;
    name: string;
    containerId?: string | null;
    server?: {
      id: string;
      name: string;
      ipAddress: string;
    } | null;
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

export interface InventoryCycle {
  id: string;
  inventoryDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  triggeredBy: 'scheduled' | 'manual';
  totalDatabases: number;
  databasesWithBackup: number;
  databasesWithoutBackup: number;
  healthyDatabases: number;
  unhealthyDatabases: number;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackupLog {
  id: string;
  databaseId: string;
  serverId: string;
  backupType: 'full' | 'incremental';
  status: 'success' | 'failed' | 'in_progress';
  source: 'container' | 'external';
  backupSize: number | null;
  duration: number | null;
  backupPath: string | null;
  startedAt: string;
  completedAt: string | null;
  errorMessage: string | null;
  metadata: Record<string, unknown> | null;
  database?: {
    id: string;
    databaseName: string;
    server: {
      id: string;
      name: string;
      engine: string;
      containerId: string | null;
      server: {
        id: string;
        name: string;
        ipAddress: string;
      } | null;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface HealthLog {
  id: string;
  databaseId: string;
  serverId: string;
  status: 'healthy' | 'warning' | 'critical' | 'unknown';
  source: 'container' | 'external';
  tablesChecked: number;
  issuesFound: number;
  corruptedTables: number;
  issueDetails: Array<{
    table: string;
    issue: string;
  }> | null;
  checkedAt: string;
  metadata: Record<string, unknown> | null;
  database?: {
    id: string;
    databaseName: string;
    server: {
      id: string;
      name: string;
      engine: string;
      containerId: string | null;
      server: {
        id: string;
        name: string;
        ipAddress: string;
      } | null;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface Alert {
  id: string;
  type: 'backup_missing' | 'backup_failed' | 'health_critical' | 'health_warning' | 'connection_failed' | 'disk_space_low';
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'active' | 'acknowledged' | 'resolved';
  title: string;
  message: string;
  databaseId: string | null;
  serverId: string | null;
  viewedAt: string | null;
  viewedBy: string | null;
  resolvedAt: string | null;
  resolvedBy: string | null;
  database?: {
    databaseName: string;
  };
  server?: {
    name: string;
  };
  createdAt: string;
  updatedAt: string;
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
export const syncDatabases = async (syncId?: string, serverId?: string) => {
  const params = new URLSearchParams();
  if (syncId) params.append('syncId', syncId);
  if (serverId) params.append('serverId', serverId);
  
  const url = params.toString() ? `/database-sync/sync?${params.toString()}` : '/database-sync/sync';
  const response = await apiClient.post(url);
  return response.data;
};

// Inventory Cycles
export const getInventoryCycles = async (params?: Record<string, unknown>): Promise<PaginatedResponse<InventoryCycle>> => {
  const response = await apiClient.get('/inventory/cycles', { params });
  return response.data;
};

export const getInventoryCycle = async (id: string): Promise<InventoryCycle> => {
  const response = await apiClient.get(`/inventory/cycles/${id}`);
  return response.data;
};

export const getLatestInventory = async (): Promise<InventoryCycle> => {
  const response = await apiClient.get('/inventory/cycles/latest');
  return response.data;
};

export const createInventoryCycle = async (data: { inventoryDate: string; triggeredBy: 'scheduled' | 'manual' }): Promise<InventoryCycle> => {
  const response = await apiClient.post('/inventory/cycles', data);
  return response.data;
};

// Backup Logs
export const getBackupLogs = async (params?: Record<string, unknown>): Promise<PaginatedResponse<BackupLog>> => {
  const response = await apiClient.get('/backup-logs', { params });
  return response.data;
};

export const getBackupLog = async (id: string): Promise<BackupLog> => {
  const response = await apiClient.get(`/backup-logs/${id}`);
  return response.data;
};

export const getBackupStatistics = async (filters?: Record<string, unknown>) => {
  const response = await apiClient.get('/backup-logs/statistics', { params: filters });
  return response.data;
};

// Health Logs
export const getHealthLogs = async (params?: Record<string, unknown>): Promise<PaginatedResponse<HealthLog>> => {
  const response = await apiClient.get('/health-logs', { params });
  return response.data;
};

export const getHealthLog = async (id: string): Promise<HealthLog> => {
  const response = await apiClient.get(`/health-logs/${id}`);
  return response.data;
};

export const getHealthStatistics = async (filters?: Record<string, unknown>) => {
  const response = await apiClient.get('/health-logs/statistics', { params: filters });
  return response.data;
};

export const getDatabasesWithIssues = async (): Promise<Database[]> => {
  const response = await apiClient.get('/databases/with-issues');
  return response.data;
};

// Alerts
export const getAlerts = async (params?: Record<string, unknown>): Promise<PaginatedResponse<Alert>> => {
  const response = await apiClient.get('/alerts', { params });
  return response.data;
};

export const getAlert = async (id: string): Promise<Alert> => {
  const response = await apiClient.get(`/alerts/${id}`);
  return response.data;
};

export const getAlertStatistics = async () => {
  const response = await apiClient.get('/alerts/statistics');
  return response.data;
};

export const acknowledgeAlert = async (id: string, userId: string): Promise<Alert> => {
  const response = await apiClient.patch(`/alerts/${id}/acknowledge`, { userId });
  return response.data;
};

export const resolveAlert = async (id: string, userId: string): Promise<Alert> => {
  const response = await apiClient.patch(`/alerts/${id}/resolve`, { userId });
  return response.data;
};

// Dashboard
export interface DashboardStats {
  totalDatabases: number;
  activeDatabases: number;
  totalServers: number;
  activeServers: number;
  backupCoverage: number;
  databasesWithBackup: number;
  criticalDatabases: number;
  coverageHistory: Array<{ date: string; coverage: number }>;
  healthHistory: Array<{ date: string; healthy: number; warning: number; critical: number }>;
}

export interface RecentActivity {
  id: string;
  type: 'backup' | 'health_check' | 'sync' | 'alert';
  description: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await apiClient.get('/dashboard/stats');
  return response.data;
};

export const getCriticalDatabases = async (): Promise<Database[]> => {
  const response = await apiClient.get('/dashboard/critical-databases');
  return response.data;
};

export const getRecentActivity = async (params?: { limit?: number }): Promise<RecentActivity[]> => {
  const response = await apiClient.get('/dashboard/recent-activity', { params });
  return response.data;
};

// Physical Servers
export interface PhysicalServer {
  id: string;
  name: string;
  ipAddress: string;
  type: string;
  status: string;
}

export const getPhysicalServers = async (): Promise<PhysicalServer[]> => {
  const response = await apiClient.get('/servers');
  return response.data;
};
