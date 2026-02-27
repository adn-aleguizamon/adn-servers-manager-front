import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { snapshotExecutionService } from '@/services/snapshot-execution.service';

export function useActiveExecutions() {
  return useQuery({
    queryKey: queryKeys.snapshotExecutions.active,
    queryFn: () => snapshotExecutionService.getActive(),
    refetchInterval: 30000,
  });
}
