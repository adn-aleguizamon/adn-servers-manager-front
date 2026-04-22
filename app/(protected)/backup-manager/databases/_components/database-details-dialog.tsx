import { useState } from 'react';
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
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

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
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!database) return null;

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      toast.success(`${fieldName} copiado al portapapeles`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      toast.error('Error al copiar');
    }
  };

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

          {/* Credenciales de Configuración */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              CREDENCIALES DE CONFIGURACIÓN
            </h3>
            
            {/* Database ID */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Database ID (DBID_{database.databaseName})</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(database.id, 'Database ID')}
                >
                  {copiedField === 'Database ID' ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="bg-muted p-3 rounded-md">
                <code className="text-sm font-mono break-all">{database.id}</code>
              </div>
            </div>

            {/* Instrucciones de uso */}
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-md space-y-2">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                💡 Configuración en el contenedor
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Agrega esta variable al archivo <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">.env</code> de tu contenedor:
              </p>
              <div className="bg-white dark:bg-gray-900 p-3 rounded border border-blue-200 dark:border-blue-800">
                <code className="text-xs font-mono">
                  DBID_{database.databaseName}={database.id}
                </code>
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
