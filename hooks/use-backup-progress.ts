import { useSSE } from './use-sse';

interface BackupProgress {
  backupId: string;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  currentTable?: string;
  totalTables: number;
  processedTables: number;
}

export function useBackupProgress(backupId: string | null) {
  const url = backupId ? `/api/backups/progress?backupId=${backupId}` : null;
  return useSSE<BackupProgress>(url);
}
