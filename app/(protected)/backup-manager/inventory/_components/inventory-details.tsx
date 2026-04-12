import { InventoryCycle } from '@/lib/api/backup-manager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface InventoryDetailsProps {
  date: Date;
  cycle: InventoryCycle | null;
}

export function InventoryDetails({ date, cycle }: InventoryDetailsProps) {
  const getStatusBadge = (status: string) => {
    const config = {
      completed: { variant: 'default' as const, label: 'Completado' },
      in_progress: { variant: 'outline' as const, label: 'En Progreso' },
      failed: { variant: 'destructive' as const, label: 'Fallido' },
      pending: { variant: 'secondary' as const, label: 'Pendiente' },
    };
    return config[status as keyof typeof config] || config.pending;
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), "d 'de' MMMM, yyyy 'a las' HH:mm", { locale: es });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Inventario del {format(date, "d 'de' MMMM, yyyy", { locale: es })}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!cycle ? (
          <p className="text-sm text-muted-foreground">
            No hay inventario registrado para esta fecha.
          </p>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Estado</p>
              <div className="mt-1">
                <Badge variant={getStatusBadge(cycle.status).variant}>
                  {getStatusBadge(cycle.status).label}
                </Badge>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total BDs</p>
                <p className="text-2xl font-bold">{cycle.totalDatabases}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tipo</p>
                <p className="text-sm">
                  {cycle.triggeredBy === 'manual' ? 'Manual' : 'Programado'}
                </p>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Con Backup:</span>
                <span className="text-sm font-medium text-green-600">
                  {cycle.databasesWithBackup}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Sin Backup:</span>
                <span className="text-sm font-medium text-red-600">
                  {cycle.databasesWithoutBackup}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Saludables:</span>
                <span className="text-sm font-medium text-green-600">
                  {cycle.healthyDatabases}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">No Saludables:</span>
                <span className="text-sm font-medium text-yellow-600">
                  {cycle.unhealthyDatabases}
                </span>
              </div>
            </div>

            <Separator />

            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Iniciado:</span>
                <span>{formatDateTime(cycle.startedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Completado:</span>
                <span>{formatDateTime(cycle.completedAt)}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
