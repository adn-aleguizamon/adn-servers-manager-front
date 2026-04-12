import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../supabase-client';

export function useRealtimeHealthLogs() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('health-logs-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'health_logs',
        },
        (payload) => {
          console.log('Health log change:', payload);
          
          queryClient.invalidateQueries({ queryKey: ['health-logs'] });
          queryClient.invalidateQueries({ queryKey: ['databases-with-issues'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
