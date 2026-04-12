import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, XCircle, HelpCircle } from 'lucide-react';

interface HealthStatusBadgeProps {
  status: 'healthy' | 'warning' | 'critical' | 'unknown';
}

export function HealthStatusBadge({ status }: HealthStatusBadgeProps) {
  const config = {
    healthy: {
      variant: 'default' as const,
      icon: CheckCircle,
      label: 'Saludable',
    },
    warning: {
      variant: 'outline' as const,
      icon: AlertTriangle,
      label: 'Advertencia',
    },
    critical: {
      variant: 'destructive' as const,
      icon: XCircle,
      label: 'Crítico',
    },
    unknown: {
      variant: 'secondary' as const,
      icon: HelpCircle,
      label: 'Desconocido',
    },
  };

  const { variant, icon: Icon, label } = config[status];

  return (
    <Badge variant={variant} className="gap-1">
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}
