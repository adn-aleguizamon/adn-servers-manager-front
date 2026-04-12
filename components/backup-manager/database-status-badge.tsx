import { Badge } from '@/components/ui/badge';

interface DatabaseStatusBadgeProps {
  status: 'active' | 'inactive';
}

export function DatabaseStatusBadge({ status }: DatabaseStatusBadgeProps) {
  const config = {
    active: {
      variant: 'default' as const,
      label: 'Activa',
    },
    inactive: {
      variant: 'secondary' as const,
      label: 'Inactiva',
    },
  };

  const { variant, label } = config[status];

  return <Badge variant={variant}>{label}</Badge>;
}
