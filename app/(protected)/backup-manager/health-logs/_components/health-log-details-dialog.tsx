import { HealthLog } from '@/lib/api/backup-manager';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { HealthStatusBadge } from '@/components/backup-manager/health-status-badge';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface HealthLogDetailsDialogProps {
  log: HealthLog | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HealthLogDetailsDialog({ log, open, onOpenChange }: HealthLogDetailsDialogProps) {
  if (!log) return null;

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
          <DialogTitle>Detalles del Health Check</DialogTitle>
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
                <HealthStatusBadge status={log.status} />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Fecha
              </label>
              <p className="text-sm">{formatDate(log.checkedAt)}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Tablas Revisadas
              </label>
              <p className="text-sm">{log.tablesChecked || 0}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Problemas Encontrados
              </label>
              <p className="text-sm font-medium text-destructive">
                {log.issuesFound || 0}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Tablas Corruptas
              </label>
              <p className="text-sm font-medium text-destructive">
                {log.corruptedTables || 0}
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

          {log.issueDetails && log.issueDetails.length > 0 && (
            <>
              <Separator />
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Detalles de Problemas
                </label>
                <div className="space-y-2 mt-2">
                  {log.issueDetails.map((issue, index) => (
                    <Alert key={index} variant="destructive">
                      <AlertDescription>
                        <div className="font-medium">{issue.table}</div>
                        <div className="text-sm">{issue.issue}</div>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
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
