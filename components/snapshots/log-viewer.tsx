'use client';

import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { Info, AlertTriangle, XCircle, Search, ChevronDown, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SnapshotLog } from '@/types/snapshot-execution';

interface LogViewerProps {
  logs: SnapshotLog[];
  isLive?: boolean;
  maxHeight?: string;
}

const LOG_LEVEL_CONFIG = {
  info: {
    icon: Info,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-transparent',
    label: 'Info',
  },
  warn: {
    icon: AlertTriangle,
    color: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-50 dark:bg-yellow-950/30',
    label: 'Warning',
  },
  error: {
    icon: XCircle,
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30',
    label: 'Error',
  },
  debug: {
    icon: Search,
    color: 'text-gray-400 dark:text-gray-500',
    bg: 'bg-transparent',
    label: 'Debug',
  },
};

export function LogViewer({ logs, isLive = false, maxHeight = '500px' }: LogViewerProps) {
  const logsEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(isLive);
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs.length, autoScroll]);

  useEffect(() => {
    setAutoScroll(isLive);
  }, [isLive]);

  const filteredLogs = levelFilter === 'all'
    ? logs
    : logs.filter(log => log.level === levelFilter);

  const toggleMetadata = (logId: string) => {
    setExpandedLogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(logId)) {
        newSet.delete(logId);
      } else {
        newSet.add(logId);
      }
      return newSet;
    });
  };

  if (logs.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No hay logs disponibles para esta ejecución.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium">
            📋 Logs ({filteredLogs.length})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-[140px] h-8 text-xs">
              <SelectValue placeholder="Filtro" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warn">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="debug">Debug</SelectItem>
            </SelectContent>
          </Select>
          {isLive && (
            <Button
              variant={autoScroll ? 'default' : 'outline'}
              size="sm"
              onClick={() => setAutoScroll(!autoScroll)}
              className="h-8 px-3 text-xs"
            >
              <ArrowDown className="h-3 w-3 mr-1" />
              Auto
            </Button>
          )}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="rounded-lg border bg-muted/30 overflow-auto font-mono text-xs"
        style={{ maxHeight }}
      >
        <div className="p-3 space-y-1">
          {filteredLogs.map((log) => {
            const config = LOG_LEVEL_CONFIG[log.level] || LOG_LEVEL_CONFIG.info;
            const Icon = config.icon;
            const timestamp = format(new Date(log.createdAt), 'HH:mm:ss');
            const isExpanded = expandedLogs.has(log.id);

            return (
              <div
                key={log.id}
                className={cn(
                  'rounded px-2 py-1.5',
                  config.bg
                )}
              >
                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground shrink-0 mt-0.5">
                    {timestamp}
                  </span>
                  <Icon className={cn('h-3.5 w-3.5 shrink-0 mt-0.5', config.color)} />
                  <div className="flex-1 min-w-0">
                    <span className={cn('break-words', config.color)}>
                      {log.message}
                    </span>
                    {log.metadata && (
                      <div className="mt-1">
                        <button
                          onClick={() => toggleMetadata(log.id)}
                          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <ChevronDown
                            className={cn(
                              'h-3 w-3 transition-transform',
                              isExpanded && 'rotate-180'
                            )}
                          />
                          <span className="text-[10px]">metadata</span>
                        </button>
                        {isExpanded && (
                          <pre className="mt-1 p-2 bg-background/50 rounded text-[10px] overflow-x-auto border">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={logsEndRef} />
        </div>
      </div>
    </div>
  );
}
