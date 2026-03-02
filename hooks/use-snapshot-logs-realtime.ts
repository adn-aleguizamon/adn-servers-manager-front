'use client';

import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';

export function useSnapshotLogsRealtime(executionId: string) {
  const queryClient = useQueryClient();

  const handleNewLog = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.snapshotExecutions.detail(executionId),
    });
  }, [queryClient, executionId]);

  useEffect(() => {
    if (!executionId) return;

    const channel = supabase
      .channel(`snapshot-logs-${executionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'snapshot_logs',
          filter: `execution_id=eq.${executionId}`,
        },
        handleNewLog,
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [executionId, handleNewLog]);
}
