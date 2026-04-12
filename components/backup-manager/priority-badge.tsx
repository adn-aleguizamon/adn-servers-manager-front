import { Badge } from '@/components/ui/badge';

interface PriorityBadgeProps {
  priority: 'low' | 'normal' | 'high' | 'critical';
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = {
    low: {
      variant: 'secondary' as const,
      label: 'Baja',
    },
    normal: {
      variant: 'default' as const,
      label: 'Normal',
    },
    high: {
      variant: 'outline' as const,
      label: 'Alta',
    },
    critical: {
      variant: 'destructive' as const,
      label: 'Crítica',
    },
  };

  const { variant, label } = config[priority];

  return <Badge variant={variant}>{label}</Badge>;
}
