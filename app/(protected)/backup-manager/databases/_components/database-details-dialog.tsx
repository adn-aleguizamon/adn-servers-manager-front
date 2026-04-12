import { Database } from '@/lib/api/backup-manager';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DatabaseStatusBadge } from '@/components/backup-manager/database-status-badge';
import { HealthStatusBadge } from '@/components/backup-manager/health-status-badge';
import { PriorityBadge } from '@/components/backup-manager/priority-badge';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface DatabaseDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  database: Database | null;
}

export function DatabaseDetailsDialog({
  open,
  onOpenChange,
  database,
}: DatabaseDetailsDialogProps) {
  if (!database) return null;

  const formatBytes = (bytes: number | null) => {
    if (!bytes) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
  };

  const formatDate = (date: string | null) => {
    if (!date) return 'Nunca';
    return new Date(date).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{database.databaseName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Servidor</p>
              <p className="text-sm">{database.server?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Estado</p>
              <div className="mt-1">
                <DatabaseStatusBadge status={database.status} />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Salud</p>
              <div className="mt-1">
                <HealthStatusBadge status={database.healthStatus} />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Prioridad</p>
              <div className="mt-1">
                <PriorityBadge priority={database.priority} />
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tamaño</p>
              <p className="text-sm">{formatBytes(database.sizeBytes)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Número de Tablas</p>
              <p className="text-sm">{database.tableCount || 0}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Monitoreo</p>
              <p className="text-sm">
                {database.monitoringEnabled ? 'Habilitado' : 'Deshabilitado'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Último Backup</p>
              <p className="text-sm">{formatDate(database.lastBackupAt)}</p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Tags</p>
            <div className="flex gap-2 flex-wrap">
              {database.tags && database.tags.length > 0 ? (
                database.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Sin tags</p>
              )}
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div>
              <p className="font-medium">Creado</p>
              <p>{formatDate(database.createdAt)}</p>
            </div>
            <div>
              <p className="font-medium">Actualizado</p>
              <p>{formatDate(database.updatedAt)}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
