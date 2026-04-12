import { useSSE } from './use-sse';

interface HealthCheckProgress {
  checkId: string;
  status: 'running' | 'completed' | 'failed';
  currentDatabase?: string;
  totalDatabases: number;
  processedDatabases: number;
  issuesFound: number;
}

export function useHealthCheckProgress(checkId: string | null) {
  const url = checkId ? `/api/health-checks/progress?checkId=${checkId}` : null;
  return useSSE<HealthCheckProgress>(url);
}
