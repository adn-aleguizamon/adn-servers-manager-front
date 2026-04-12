import { memo } from 'react';
import { Badge } from '@/components/ui/badge';

interface DatabaseStatusBadgeProps {
  status: 'active' | 'inactive';
}

export const DatabaseStatusBadge = memo(function DatabaseStatusBadge({ status }: DatabaseStatusBadgeProps) {
  return (
    <Badge variant={status === 'active' ? 'default' : 'secondary'}>
      {status === 'active' ? 'Activa' : 'Inactiva'}
    </Badge>
  );
});
