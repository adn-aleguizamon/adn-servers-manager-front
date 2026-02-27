import { Badge } from '@/components/ui/badge';
import {
  CheckCircle,
  XCircle,
  Clock,
  Camera,
  Timer,
  Search,
  ArrowDown,
  ArrowUp,
  Trash2,
  Ban,
  LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
  className?: string;
}

interface StatusConfig {
  color: string;
  icon: LucideIcon;
  label: string;
}

const executionStatusConfig: Record<string, StatusConfig> = {
  PENDING: {
    color: 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400',
    icon: Clock,
    label: 'Pendiente',
  },
  VALIDATING: {
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    icon: Search,
    label: 'Validando',
  },
  SHUTTING_DOWN: {
    color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
    icon: ArrowDown,
    label: 'Apagando',
  },
  CREATING_SNAPSHOT: {
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    icon: Camera,
    label: 'Creando snapshot',
  },
  WAITING_TASK: {
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    icon: Timer,
    label: 'Esperando tarea',
  },
  STARTING_UP: {
    color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
    icon: ArrowUp,
    label: 'Encendiendo',
  },
  CLEANING_UP: {
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    icon: Trash2,
    label: 'Limpiando',
  },
  COMPLETED: {
    color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    icon: CheckCircle,
    label: 'Completado',
  },
  FAILED: {
    color: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    icon: XCircle,
    label: 'Fallido',
  },
  CANCELLED: {
    color: 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400',
    icon: Ban,
    label: 'Cancelado',
  },
};

const configStatusConfig: Record<string, StatusConfig> = {
  active: {
    color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    icon: CheckCircle,
    label: 'Activo',
  },
  paused: {
    color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    icon: Clock,
    label: 'Pausado',
  },
};

export function StatusBadge({ status, size = 'md', className }: StatusBadgeProps) {
  const config =
    executionStatusConfig[status] ||
    configStatusConfig[status] || {
      color: 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400',
      icon: Clock,
      label: status,
    };

  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-2.5 py-1 gap-1.5',
  };

  const iconSizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
  };

  return (
    <Badge
      className={cn(
        config.color,
        sizeClasses[size],
        'inline-flex items-center font-medium',
        className
      )}
      variant="outline"
    >
      <Icon className={iconSizeClasses[size]} />
      {config.label}
    </Badge>
  );
}
