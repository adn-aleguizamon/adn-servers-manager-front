export const queryKeys = {
  snapshotConfigs: {
    all: ['snapshot-configs'] as const,
    detail: (id: string) => ['snapshot-configs', id] as const,
  },
  snapshotExecutions: {
    all: ['snapshot-executions'] as const,
    active: ['active-executions'] as const,
    detail: (id: string) => ['snapshot-execution', id] as const,
  },
  netcupServers: {
    all: ['netcup-servers'] as const,
    detail: (id: number) => ['netcup-server', id] as const,
    snapshots: (serverId: number) => ['netcup-server-snapshots', serverId] as const,
  },
  auditLogs: {
    all: ['audit-logs'] as const,
  },
};
