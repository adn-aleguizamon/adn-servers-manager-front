import { BackupLog } from '@/lib/api/backup-manager';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { formatBytes, formatDuration } from '@/lib/utils';

interface BackupLogDetailsDialogProps {
  log: BackupLog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BackupLogDetailsDialog({ log, open, onOpenChange }: BackupLogDetailsDialogProps) {
  if (!log) return null;

  const duration = log.completedAt && log.startedAt
    ? new Date(log.completedAt).getTime() - new Date(log.startedAt).getTime()
    : null;

  const formatDate = (date: string) => {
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
          <DialogTitle>Detalles del Backup</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Base de Datos
              </label>
              <p className="text-sm font-medium">{log.database?.databaseName || 'N/A'}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Servidor BD
              </label>
              <p className="text-sm font-medium">{log.database?.server?.name || 'N/A'}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Servidor Físico
              </label>
              <p className="text-sm font-medium">{log.database?.server?.server?.name || 'N/A'}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Estado
              </label>
              <div className="mt-1">
                <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                  {log.status === 'success' ? 'Exitoso' : log.status === 'failed' ? 'Fallido' : 'En progreso'}
                </Badge>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Tipo
              </label>
              <div className="mt-1">
                <Badge variant="outline">
                  {log.backupType === 'full' ? 'Completo' : 'Incremental'}
                </Badge>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Tamaño
              </label>
              <p className="text-sm">{log.backupSize ? formatBytes(log.backupSize) : 'N/A'}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Duración
              </label>
              <p className="text-sm">{log.duration ? formatDuration(log.duration * 1000) : 'N/A'}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Inicio
              </label>
              <p className="text-sm">{formatDate(log.startedAt)}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Fin
              </label>
              <p className="text-sm">
                {log.completedAt ? formatDate(log.completedAt) : 'En progreso'}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Origen
              </label>
              <div className="mt-1">
                <Badge variant="secondary">{log.source}</Badge>
              </div>
            </div>
          </div>

          {log.backupPath && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Ruta del Backup
                </label>
                <p className="text-sm font-mono bg-muted p-2 rounded mt-1">
                  {log.backupPath}
                </p>
              </div>
            </>
          )}

          {log.errorMessage && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-destructive">
                  Error
                </label>
                <p className="text-sm bg-destructive/10 p-2 rounded mt-1">
                  {log.errorMessage}
                </p>
              </div>
            </>
          )}

          {log.metadata && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Metadata
                </label>
                <pre className="text-xs bg-muted p-2 rounded overflow-auto mt-1">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
