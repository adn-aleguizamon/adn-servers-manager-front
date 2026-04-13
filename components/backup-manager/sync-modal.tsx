'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { useSyncProgress, SyncProgress } from '@/hooks/use-sync-progress';
import { SyncProgressCard } from './sync-progress-card';

interface SyncModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  syncId: string | null;
}

export function SyncModal({ open, onOpenChange, syncId }: SyncModalProps) {
  const { data, isConnected } = useSyncProgress(syncId);
  
  const [progress, setProgress] = useState<SyncProgress>({
    syncId: syncId || '',
    status: 'running',
    totalServers: 0,
    processedServers: 0,
    totalDatabases: 0,
    createdDatabases: 0,
    updatedDatabases: 0,
    deactivatedDatabases: 0,
    reactivatedDatabases: 0,
    errors: [],
    startedAt: new Date().toISOString(),
  });

  useEffect(() => {
    if (data) {
      console.log('[SyncModal] Data received:', data);
      setProgress(data);
      
      if (data.status === 'completed' && data.errors.length === 0) {
        // Solo cerrar automáticamente si se completó sin errores
        setTimeout(() => {
          onOpenChange(false);
        }, 3000);
      }
    }
  }, [data, onOpenChange]);

  const getStatusIcon = () => {
    switch (progress.status) {
      case 'running':
        return <Loader2 className="h-5 w-5 animate-spin text-blue-600" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600" />;
    }
  };

  const getStatusText = () => {
    switch (progress.status) {
      case 'running':
        return 'Sincronizando...';
      case 'completed':
        return 'Sincronización Completada';
      case 'failed':
        return 'Sincronización Fallida';
    }
  };

  const progressPercentage = progress.totalServers > 0
    ? (progress.processedServers / progress.totalServers) * 100
    : 0;
  
  console.log('[SyncModal] Progress percentage:', progressPercentage, 'processed:', progress.processedServers, 'total:', progress.totalServers);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getStatusIcon()}
            {getStatusText()}
          </DialogTitle>
          <DialogDescription>
            {progress.status === 'running' && (
              <span>
                Procesando servidor {progress.processedServers} de {progress.totalServers}
                {progress.currentServer && ` - ${progress.currentServer}`}
              </span>
            )}
            {progress.status === 'completed' && (
              <span>La sincronización se completó exitosamente</span>
            )}
            {progress.status === 'failed' && (
              <span>La sincronización falló. Revisa los errores.</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progreso</span>
              <span className="font-medium">{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {!isConnected && progress.status === 'running' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Conexión Perdida</AlertTitle>
              <AlertDescription>
                Se perdió la conexión con el servidor. Reconectando...
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <SyncProgressCard
              label="Creadas"
              value={progress.createdDatabases}
              variant="success"
            />
            <SyncProgressCard
              label="Actualizadas"
              value={progress.updatedDatabases}
              variant="info"
            />
            <SyncProgressCard
              label="Desactivadas"
              value={progress.deactivatedDatabases}
              variant="warning"
            />
            <SyncProgressCard
              label="Reactivadas"
              value={progress.reactivatedDatabases}
              variant="success"
            />
          </div>

          {progress.errors.length > 0 && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Errores ({progress.errors.length})</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                  {progress.errors.map((error, index) => (
                    <div key={index} className="text-sm">
                      • {error}
                    </div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {progress.status !== 'running' && (
            <div className="flex justify-end">
              <Button onClick={() => onOpenChange(false)}>
                Cerrar
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
