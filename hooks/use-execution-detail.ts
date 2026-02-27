import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { snapshotExecutionService } from '@/services/snapshot-execution.service';

const ACTIVE_STATUSES = [
  'PENDING',
  'VALIDATING',
  'SHUTTING_DOWN',
  'CREATING_SNAPSHOT',
  'WAITING_TASK',
  'STARTING_UP',
  'CLEANING_UP',
];

export function useExecutionDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.snapshotExecutions.detail(id),
    queryFn: () => snapshotExecutionService.getById(id),
    refetchInterval: (query) => {
      const data = query.state.data;
      return data && ACTIVE_STATUSES.includes(data.status) ? 5000 : false;
    },
  });
}
