'use client';

import { useQuery } from '@tanstack/react-query';
import { netcupAuthService } from '@/services/netcup-auth.service';

export function useNetcupAuth() {
  return useQuery({
    queryKey: ['netcup-auth-status'],
    queryFn: () => netcupAuthService.getStatus(),
    staleTime: 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
}
