'use client';

import { useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Info, AlertTriangle, XCircle, Bug } from 'lucide-react';
import type { SnapshotLog } from '@/types/snapshot-execution';
import { cn } from '@/lib/utils';

interface LogViewerProps {
  logs: SnapshotLog[];
  autoScroll?: boolean;
}

const LOG_LEVEL_CONFIG = {
  info: {
    icon: Info,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  warn: {
    icon: AlertTriangle,
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
  },
  error: {
    icon: XCircle,
    color: 'text-red-500',
    bg: 'bg-red-500/10',
  },
  debug: {
    icon: Bug,
    color: 'text-gray-500',
    bg: 'bg-gray-500/10',
  },
};

export function LogViewer({ logs, autoScroll = false }: LogViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  if (logs.length === 0) {
    return (
      <Card className="p-8">
        <p className="text-center text-muted-foreground">
          No hay logs disponibles para esta ejecución.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <Info className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Logs del proceso</h3>
      </div>
      <ScrollArea className="h-[400px] w-full rounded-md border" ref={scrollRef}>
        <div className="p-4 space-y-2 font-mono text-sm">
          {logs.map((log) => {
            const config = LOG_LEVEL_CONFIG[log.level as keyof typeof LOG_LEVEL_CONFIG] || LOG_LEVEL_CONFIG.info;
            const Icon = config.icon;
            const timestamp = format(new Date(log.createdAt), 'HH:mm:ss', { locale: es });

            return (
              <div
                key={log.id}
                className={cn(
                  'flex items-start gap-3 p-2 rounded-md',
                  config.bg
                )}
              >
                <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', config.color)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-muted-foreground text-xs">
                      {timestamp}
                    </span>
                    <span className={cn('text-xs font-semibold uppercase', config.color)}>
                      {log.level}
                    </span>
                  </div>
                  <p className="mt-1 break-words">{log.message}</p>
                  {log.metadata && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
                        Ver metadata
                      </summary>
                      <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-x-auto">
                        {JSON.stringify(log.metadata, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Card>
  );
}
