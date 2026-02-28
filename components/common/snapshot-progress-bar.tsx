'use client';

import { cn } from '@/lib/utils';

interface SnapshotProgressBarProps {
  progress: number;
  status: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const getStatusColor = (status: string): string => {
  const upperStatus = status.toUpperCase();
  
  if (upperStatus === 'PENDING') {
    return 'bg-gray-500 dark:bg-gray-600';
  }
  
  if (
    upperStatus === 'VALIDATING' ||
    upperStatus === 'CREATING_SNAPSHOT' ||
    upperStatus === 'WAITING_TASK' ||
    upperStatus === 'CLEANING_UP'
  ) {
    return 'bg-blue-500 dark:bg-blue-600';
  }
  
  if (upperStatus === 'SHUTTING_DOWN' || upperStatus === 'STARTING_UP') {
    return 'bg-orange-500 dark:bg-orange-600';
  }
  
  if (upperStatus === 'COMPLETED') {
    return 'bg-green-500 dark:bg-green-600';
  }
  
  if (upperStatus === 'FAILED') {
    return 'bg-red-500 dark:bg-red-600';
  }
  
  return 'bg-blue-500 dark:bg-blue-600';
};

const isActiveStatus = (status: string): boolean => {
  const upperStatus = status.toUpperCase();
  return (
    upperStatus !== 'COMPLETED' &&
    upperStatus !== 'FAILED' &&
    upperStatus !== 'CANCELLED'
  );
};

const getSizeClass = (size: 'sm' | 'md' | 'lg'): string => {
  switch (size) {
    case 'sm':
      return 'h-1';
    case 'md':
      return 'h-2';
    case 'lg':
      return 'h-3';
    default:
      return 'h-2';
  }
};

export function SnapshotProgressBar({
  progress,
  status,
  showPercentage = false,
  size = 'md',
}: SnapshotProgressBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);
  const statusColor = getStatusColor(status);
  const isActive = isActiveStatus(status);
  const sizeClass = getSizeClass(size);

  return (
    <div className="flex items-center gap-3 w-full">
      <div className={cn('flex-1 bg-muted rounded-full overflow-hidden', sizeClass)}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out relative',
            statusColor,
            isActive && 'animate-shimmer'
          )}
          style={{ width: `${clampedProgress}%` }}
        >
          {isActive && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-slide" />
          )}
        </div>
      </div>
      {showPercentage && (
        <span className="text-sm font-medium text-muted-foreground min-w-[3ch] text-right">
          {Math.round(clampedProgress)}%
        </span>
      )}
    </div>
  );
}
