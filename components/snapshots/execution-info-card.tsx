'use client';

import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/common/status-badge';
import { formatDuration, formatSize } from '@/lib/format-utils';
import { Server, Calendar, Clock, HardDrive, Zap, Power, PowerOff, Trash2, Link as LinkIcon } from 'lucide-react';
import type { SnapshotExecutionDetail } from '@/types/snapshot-execution';

interface ExecutionInfoCardProps {
  execution: SnapshotExecutionDetail;
}

const ACTIVE_STATUSES = [
  'PENDING',
  'VALIDATING',
  'SHUTTING_DOWN',
  'CREATING_SNAPSHOT',
  'WAITING_TASK',
  'STARTING_UP',
  'CLEANING_UP',
];

export function ExecutionInfoCard({ execution }: ExecutionInfoCardProps) {
  const isActive = ACTIVE_STATUSES.includes(execution.status);
  const serverName = execution.config?.netcupServerName || `Server ${execution.netcupServerId}`;
  const duration = formatDuration(execution.startedAt, execution.completedAt);
  const size = formatSize(execution.snapshotSize);
  const startDate = format(new Date(execution.startedAt), "dd/MM/yyyy HH:mm:ss", { locale: es });
  const endDate = execution.completedAt 
    ? format(new Date(execution.completedAt), "dd/MM/yyyy HH:mm:ss", { locale: es })
    : '-';

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground shrink-0" />
              <h2 className="text-lg sm:text-2xl font-bold truncate">
                {serverName}
              </h2>
            </div>
            <p className="text-sm sm:text-base text-muted-foreground truncate">
              {execution.snapshotName || 'Sin nombre'}
            </p>
          </div>
          <StatusBadge status={execution.status} />
        </div>

        {isActive && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progreso</span>
              <span className="font-medium">{execution.progress}%</span>
            </div>
            <Progress value={execution.progress} className="h-3" />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Inicio</p>
              <p className="text-sm font-medium">{startDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Fin</p>
              <p className="text-sm font-medium">{endDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Duración</p>
              <p className="text-sm font-medium">{isActive ? 'En curso...' : duration}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <HardDrive className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Tamaño</p>
              <p className="text-sm font-medium">{size}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Zap className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Trigger</p>
              <Badge variant={execution.triggeredBy === 'scheduler' ? 'secondary' : 'outline'}>
                {execution.triggeredBy}
              </Badge>
            </div>
          </div>

          {execution.netcupTaskUuid && (
            <div className="flex items-center gap-3">
              <LinkIcon className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Tarea Netcup</p>
                <p className="text-sm font-mono text-muted-foreground truncate max-w-[200px]">
                  {execution.netcupTaskUuid}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t">
          <h3 className="text-sm font-semibold mb-3">Resumen</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              {execution.serverWasShutdown ? (
                <>
                  <PowerOff className="h-4 w-4 text-green-500" />
                  <span>Servidor apagado antes del snapshot</span>
                </>
              ) : (
                <>
                  <Power className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Servidor no fue apagado</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm">
              {execution.serverWasStarted ? (
                <>
                  <Power className="h-4 w-4 text-green-500" />
                  <span>Servidor encendido después del snapshot</span>
                </>
              ) : (
                <>
                  <PowerOff className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Servidor no fue encendido</span>
                </>
              )}
            </div>
            {execution.snapshotsCleaned > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <Trash2 className="h-4 w-4 text-green-500" />
                <span>{execution.snapshotsCleaned} snapshot{execution.snapshotsCleaned > 1 ? 's' : ''} antiguo{execution.snapshotsCleaned > 1 ? 's' : ''} eliminado{execution.snapshotsCleaned > 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </div>

        {execution.errorMessage && (
          <div className="pt-4 border-t">
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-md">
              <p className="text-sm font-semibold text-red-500 mb-1">Error</p>
              <p className="text-sm text-red-400">{execution.errorMessage}</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
