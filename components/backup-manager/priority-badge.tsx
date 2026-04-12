import { memo } from 'react';
import { Badge } from '@/components/ui/badge';

interface PriorityBadgeProps {
  priority: 'low' | 'medium' | 'high' | 'critical' | 'normal';
}

export const PriorityBadge = memo(function PriorityBadge({ priority }: PriorityBadgeProps) {
  const variants = {
    low: { variant: 'secondary' as const, label: 'Baja', className: '' },
    normal: { variant: 'default' as const, label: 'Normal', className: '' },
    medium: { variant: 'default' as const, label: 'Media', className: '' },
    high: { variant: 'default' as const, label: 'Alta', className: 'bg-orange-500' },
    critical: { variant: 'destructive' as const, label: 'Crítica', className: '' },
  };

  const config = variants[priority];

  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  );
});
