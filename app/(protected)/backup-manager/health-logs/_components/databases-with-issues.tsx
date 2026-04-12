import { Database } from '@/lib/api/backup-manager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { HealthStatusBadge } from '@/components/backup-manager/health-status-badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface DatabasesWithIssuesProps {
  databases: Database[];
}

export function DatabasesWithIssues({ databases }: DatabasesWithIssuesProps) {
  return (
    <Alert variant="destructive">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Bases de Datos con Problemas</AlertTitle>
      <AlertDescription>
        <div className="mt-4 space-y-2">
          {databases.slice(0, 5).map((db) => (
            <div key={db.id} className="flex items-center justify-between p-2 bg-background rounded">
              <div className="flex items-center gap-4">
                <div>
                  <div className="font-medium">{db.databaseName}</div>
                  <div className="text-xs text-muted-foreground">
                    {db.server?.name || 'N/A'}
                  </div>
                </div>
                <HealthStatusBadge status={db.healthStatus} />
              </div>
              <Link href={`/backup-manager/databases/${db.id}`}>
                <Button variant="outline" size="sm">
                  Ver Detalles
                </Button>
              </Link>
            </div>
          ))}
          {databases.length > 5 && (
            <div className="text-sm text-muted-foreground text-center pt-2">
              Y {databases.length - 5} más...
            </div>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}
