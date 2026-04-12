import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SyncProgressCardProps {
  label: string;
  value: number;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export function SyncProgressCard({ label, value, variant }: SyncProgressCardProps) {
  const variantStyles = {
    success: 'text-green-600 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800',
    info: 'text-blue-600 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800',
    warning: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800',
    error: 'text-red-600 bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800',
  };

  return (
    <Card className={cn('border-l-4', variantStyles[variant])}>
      <CardContent className="p-4">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className="text-2xl font-bold mt-1">{value}</div>
      </CardContent>
    </Card>
  );
}
