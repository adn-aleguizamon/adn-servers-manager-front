export interface SnapshotExecution {
  id: string;
  configId: string;
  netcupServerId: number;
  serverName: string;
  snapshotName: string | null;
  netcupTaskUuid: string | null;
  status: string;
  progress: number;
  errorMessage: string | null;
  snapshotSize: string | null;
  serverWasShutdown: boolean;
  serverWasStarted: boolean;
  snapshotsCleaned: number;
  startedAt: string;
  completedAt: string | null;
  triggeredBy: string;
  config?: {
    netcupServerName: string;
  };
}

export interface ExecutionQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  configId?: string;
  netcupServerId?: number;
  status?: string;
  from?: string;
  to?: string;
}

export interface SnapshotLog {
  id: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface SnapshotExecutionDetail extends SnapshotExecution {
  logs: SnapshotLog[];
}
