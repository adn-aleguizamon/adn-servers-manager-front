'use client';

import { SnapshotConfig } from '@/services/snapshot-config.service';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Server, Pause, Play, Edit, Trash2, MoreVertical, Loader2 } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { es } from 'date-fns/locale';
import cronstrue from 'cronstrue/i18n';
import { useToggleSnapshotConfig, useDeleteSnapshotConfig } from '@/hooks/use-snapshot-configs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';

interface ConfigCardProps {
  config: SnapshotConfig;
}

export function ConfigCard({ config }: ConfigCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const toggleMutation = useToggleSnapshotConfig();
  const deleteMutation = useDeleteSnapshotConfig();
  const { user } = useAuth();

  const canEdit = ['superadmin', 'admin', 'operator'].includes(user?.role || '');
  const canDelete = ['superadmin', 'admin'].includes(user?.role || '');

  const handleToggle = () => {
    toggleMutation.mutate(config.id);
  };

  const handleDelete = () => {
    deleteMutation.mutate(config.id);
    setShowDeleteDialog(false);
  };

  const getCronDescription = () => {
    try {
      return cronstrue.toString(config.schedule, { locale: 'es' });
    } catch {
      return config.schedule;
    }
  };

  const getLastExecutionText = () => {
    if (!config.lastExecution) return 'Sin ejecuciones';

    const statusIcon = config.lastExecution.status === 'COMPLETED' ? '✅' : '❌';
    const timeAgo = config.lastExecution.completedAt
      ? formatDistanceToNow(new Date(config.lastExecution.completedAt), {
          addSuffix: true,
          locale: es,
        })
      : 'en progreso';

    return `${statusIcon} ${timeAgo}`;
  };

  const getNextExecutionText = () => {
    if (!config.enabled) return 'Pausado';
    if (!config.nextExecutionAt) return 'Calculando...';

    try {
      const nextDate = new Date(config.nextExecutionAt);
      if (isNaN(nextDate.getTime())) return 'Calculando...';

      const relativeTime = formatDistanceToNow(nextDate, {
        addSuffix: true,
        locale: es
      });
      const exactDate = format(nextDate, "dd/MM/yyyy HH:mm", { locale: es });

      return `${relativeTime} (${exactDate})`;
    } catch {
      return 'Calculando...';
    }
  };

  const getSnapshotTypeText = () => {
    const parts = [];
    parts.push(config.diskName);
    parts.push(config.onlineSnapshot ? 'Online' : 'Offline');
    if (config.shutdownBefore && config.startupAfter) {
      parts.push('Shutdown+Start');
    } else if (config.shutdownBefore) {
      parts.push('Shutdown');
    } else if (config.startupAfter) {
      parts.push('Start');
    }
    return parts.join(' | ');
  };

  return (
    <>
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Server className="h-5 w-5 text-muted-foreground" />
                <div>
                  <h3 className="font-semibold">
                    {config.netcupServerName} ({config.netcupServerId})
                  </h3>
                </div>
              </div>
              <Badge variant={config.enabled ? 'default' : 'secondary'}>
                {config.enabled ? '🟢 Activo' : '🟡 Pausado'}
              </Badge>
            </div>

            <div className="text-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Cron:</span>
                <span className="font-mono text-xs">{config.schedule}</span>
              </div>
              <div className="text-muted-foreground">
                {getCronDescription()}
              </div>
            </div>

            <div className="text-sm">
              <span className="text-muted-foreground">Configuración: </span>
              <span>{getSnapshotTypeText()}</span>
            </div>

            <div className="text-sm">
              <span className="text-muted-foreground">Retención: </span>
              <span>
                {config.retentionDays} días / máx {config.maxSnapshots} snapshots
              </span>
            </div>

            <div className="text-sm space-y-1">
              <div>
                <span className="text-muted-foreground">Último: </span>
                <span>{getLastExecutionText()}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Próximo: </span>
                <span>{getNextExecutionText()}</span>
              </div>
            </div>

            {config.description && (
              <div className="text-sm text-muted-foreground italic">
                {config.description}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 flex-wrap">
              {canEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggle}
                  disabled={toggleMutation.isPending}
                  className="min-h-[44px] sm:min-h-0"
                >
                  {toggleMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {!toggleMutation.isPending && (
                    config.enabled ? (
                      <>
                        <Pause className="h-4 w-4 sm:mr-1" />
                        <span className="hidden sm:inline">Pausar</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 sm:mr-1" />
                        <span className="hidden sm:inline">Reanudar</span>
                      </>
                    )
                  )}
                </Button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="min-h-[44px] sm:min-h-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {canEdit && (
                    <Link href={`/snapshots/configs/${config.id}/edit`}>
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                    </Link>
                  )}
                  {canDelete && (
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Eliminar
                    </DropdownMenuItem>
                  )}
                  {!canEdit && !canDelete && (
                    <DropdownMenuItem disabled>
                      Sin permisos
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base sm:text-lg">¿Eliminar configuración?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2 text-sm">
              <p>
                Se eliminará la configuración de snapshots automáticos para el servidor{' '}
                <strong>{config.netcupServerName} ({config.netcupServerId})</strong>.
              </p>
              <p>
                Esto también eliminará el historial de ejecuciones y logs asociados.
              </p>
              <p className="font-semibold">
                Esta acción no se puede deshacer.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel disabled={deleteMutation.isPending} className="m-0">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 m-0"
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              🗑️ Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
