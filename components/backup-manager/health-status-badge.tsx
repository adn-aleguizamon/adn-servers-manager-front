import { memo } from 'react';
import { Badge } from '@/components/ui/badge';

interface HealthStatusBadgeProps {
  status: 'healthy' | 'warning' | 'critical' | 'unknown';
}

export const HealthStatusBadge = memo(function HealthStatusBadge({ status }: HealthStatusBadgeProps) {
  const variants = {
    healthy: { variant: 'default' as const, label: 'Saludable', className: 'bg-green-500' },
    warning: { variant: 'default' as const, label: 'Advertencia', className: 'bg-yellow-500' },
    critical: { variant: 'destructive' as const, label: 'Crítico', className: '' },
    unknown: { variant: 'secondary' as const, label: 'Desconocido', className: '' },
  };

  const config = variants[status];

  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  );
});
