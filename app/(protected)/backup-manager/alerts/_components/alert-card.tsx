import { Alert } from '@/lib/api/backup-manager';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, XCircle, AlertCircle, Info, Check, X } from 'lucide-react';
import Link from 'next/link';

interface AlertCardProps {
  alert: Alert;
  onAcknowledge: () => void;
  onResolve: () => void;
}

export function AlertCard({ alert, onAcknowledge, onResolve }: AlertCardProps) {
  const getSeverityConfig = (severity: string) => {
    const configs = {
      critical: {
        icon: XCircle,
        variant: 'destructive' as const,
        bgColor: 'bg-red-50 dark:bg-red-950',
        borderColor: 'border-red-200 dark:border-red-800',
      },
      high: {
        icon: AlertTriangle,
        variant: 'destructive' as const,
        bgColor: 'bg-orange-50 dark:bg-orange-950',
        borderColor: 'border-orange-200 dark:border-orange-800',
      },
      medium: {
        icon: AlertCircle,
        variant: 'outline' as const,
        bgColor: 'bg-yellow-50 dark:bg-yellow-950',
        borderColor: 'border-yellow-200 dark:border-yellow-800',
      },
      low: {
        icon: Info,
        variant: 'secondary' as const,
        bgColor: 'bg-blue-50 dark:bg-blue-950',
        borderColor: 'border-blue-200 dark:border-blue-800',
      },
    };
    return configs[severity as keyof typeof configs] || configs.low;
  };

  const config = getSeverityConfig(alert.severity);
  const Icon = config.icon;

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      backup_missing: 'Backup Faltante',
      backup_failed: 'Backup Fallido',
      health_critical: 'Salud Crítica',
      health_warning: 'Advertencia de Salud',
      connection_failed: 'Conexión Fallida',
      disk_space_low: 'Espacio en Disco Bajo',
    };
    return labels[type] || type;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className={`${config.bgColor} border-l-4 ${config.borderColor}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <Icon className={`h-5 w-5 mt-0.5 ${
              alert.severity === 'critical' || alert.severity === 'high' 
                ? 'text-destructive' 
                : 'text-muted-foreground'
            }`} />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant={config.variant}>{alert.severity}</Badge>
                <Badge variant="outline">{getTypeLabel(alert.type)}</Badge>
                {alert.status !== 'active' && (
                  <Badge variant="secondary">{alert.status}</Badge>
                )}
              </div>
              <h3 className="font-semibold text-lg">{alert.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {alert.message}
              </p>
            </div>
          </div>

          {alert.status === 'active' && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onAcknowledge}
              >
                <Check className="h-4 w-4 mr-1" />
                Marcar Vista
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={onResolve}
              >
                <X className="h-4 w-4 mr-1" />
                Resolver
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            {alert.database && (
              <Link 
                href={`/backup-manager/databases/${alert.databaseId}`}
                className="hover:underline"
              >
                BD: {alert.database.databaseName}
              </Link>
            )}
            {alert.server && (
              <Link 
                href={`/backup-manager/database-servers/${alert.serverId}`}
                className="hover:underline"
              >
                Servidor: {alert.server.name}
              </Link>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span>{formatDate(alert.createdAt)}</span>
            {alert.viewedAt && (
              <span className="text-xs">
                Vista por {alert.viewedBy} el {formatDate(alert.viewedAt)}
              </span>
            )}
            {alert.resolvedAt && (
              <span className="text-xs">
                Resuelta por {alert.resolvedBy} el {formatDate(alert.resolvedAt)}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
