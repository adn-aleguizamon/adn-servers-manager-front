import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { snapshotExecutionService } from '@/services/snapshot-execution.service';
import type { ExecutionQueryParams } from '@/types/snapshot-execution';

export function useSnapshotExecutions(params?: ExecutionQueryParams) {
  return useQuery({
    queryKey: [...queryKeys.snapshotExecutions.all, params],
    queryFn: () => snapshotExecutionService.list(params),
  });
}
