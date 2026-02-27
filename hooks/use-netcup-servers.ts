import { useQuery } from '@tanstack/react-query';
import { netcupServerService } from '@/services/netcup-server.service';
import { queryKeys } from '@/lib/query-keys';

export function useNetcupServers() {
  return useQuery({
    queryKey: queryKeys.netcupServers.all,
    queryFn: () => netcupServerService.list(),
    staleTime: 60 * 1000,
  });
}
