'use client';

import { useState } from 'react';
import { DatabaseServer } from '@/lib/api/backup-manager';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

interface ServerDetailsDialogProps {
  server: DatabaseServer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ServerDetailsDialog({
  server,
  open,
  onOpenChange,
}: ServerDetailsDialogProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);

  if (!server) return null;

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

  const maskApiKey = (key: string) => {
    if (!key) return '';
    const prefix = key.substring(0, 12);
    return `${prefix}${'*'.repeat(20)}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalles del Servidor</DialogTitle>
          <DialogDescription>
            Información de configuración y credenciales
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información General */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              INFORMACIÓN GENERAL
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Nombre</p>
                <p className="font-medium">{server.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Engine</p>
                <Badge variant="outline">{server.engine}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Host</p>
                <p className="font-mono text-sm">{server.host}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Puerto</p>
                <p className="font-mono text-sm">{server.port}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Estado</p>
                <Badge variant={server.status === 'active' ? 'default' : 'secondary'}>
                  {server.status}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Método de Monitoreo</p>
                <Badge variant="outline">{server.monitoringMethod || 'N/A'}</Badge>
              </div>
            </div>
          </div>

          {/* Credenciales de Configuración */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-sm font-semibold text-muted-foreground">
              CREDENCIALES DE CONFIGURACIÓN
            </h3>
            
            {/* Server ID */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Server ID (MONITOR_SERVER_ID)</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(server.id, 'Server ID')}
                >
                  {copiedField === 'Server ID' ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="bg-muted p-3 rounded-md">
                <code className="text-sm font-mono break-all">{server.id}</code>
              </div>
            </div>

            {/* API Key */}
            {server.apiKey && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">API Key (MONITOR_API_KEY)</p>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(server.apiKey!, 'API Key')}
                    >
                      {copiedField === 'API Key' ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="bg-muted p-3 rounded-md">
                  <code className="text-sm font-mono break-all">
                    {showApiKey ? server.apiKey : maskApiKey(server.apiKey)}
                  </code>
                </div>
              </div>
            )}

            {/* Instrucciones de uso */}
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-md space-y-2">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                💡 Configuración en el contenedor
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Agrega estas variables al archivo <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">.env</code> de tu contenedor:
              </p>
              <div className="bg-white dark:bg-gray-900 p-3 rounded border border-blue-200 dark:border-blue-800">
                <code className="text-xs font-mono block space-y-1">
                  <div>MONITOR_API_URL=https://qa.sm-api.apps-adn.com/api</div>
                  <div>MONITOR_API_KEY={server.apiKey ? maskApiKey(server.apiKey) : '...'}</div>
                  <div>MONITOR_SERVER_ID={server.id}</div>
                </code>
              </div>
            </div>
          </div>

          {/* Estadísticas */}
          {(server.totalDatabases !== undefined || server.lastBackupAt || server.lastHealthCheckAt) && (
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-muted-foreground">
                ESTADÍSTICAS
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {server.totalDatabases !== undefined && (
                  <div>
                    <p className="text-sm text-muted-foreground">Bases de Datos</p>
                    <p className="text-2xl font-bold">{server.totalDatabases}</p>
                  </div>
                )}
                {server.lastBackupAt && (
                  <div>
                    <p className="text-sm text-muted-foreground">Último Backup</p>
                    <p className="text-sm font-medium">
                      {new Date(server.lastBackupAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {server.lastHealthCheckAt && (
                  <div>
                    <p className="text-sm text-muted-foreground">Último Health Check</p>
                    <p className="text-sm font-medium">
                      {new Date(server.lastHealthCheckAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
