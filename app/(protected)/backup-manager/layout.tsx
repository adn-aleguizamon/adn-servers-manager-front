'use client';

import { useRealtimeDatabases } from '@/lib/realtime/use-realtime-databases';
import { useRealtimeAlerts } from '@/lib/realtime/use-realtime-alerts';
import { useRealtimeHealthLogs } from '@/lib/realtime/use-realtime-health-logs';

export default function BackupManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useRealtimeDatabases();
  useRealtimeAlerts();
  useRealtimeHealthLogs();

  return (
    <div className="flex flex-col gap-6">
      {children}
    </div>
  );
}
