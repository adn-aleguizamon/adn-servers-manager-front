'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function DevLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleDevLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/api/auth/dev-login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Dev mode is not enabled');
      }

      const data = await response.json();
      setSuccess(true);

      // Redirigir al dashboard después de 1 segundo
      setTimeout(() => {
        router.push('/snapshots');
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión en modo desarrollo');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            🔓 Modo de Desarrollo
          </CardTitle>
          <CardDescription className="text-center">
            Login sin SSO para desarrollo local
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-500 bg-green-50 text-green-900 dark:bg-green-900/20 dark:text-green-100">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Login exitoso. Redirigiendo...
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Button
              onClick={handleDevLogin}
              disabled={isLoading || success}
              className="w-full"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Iniciando sesión...
                </>
              ) : success ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Sesión iniciada
                </>
              ) : (
                'Iniciar sesión en modo desarrollo'
              )}
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/signin')}
              disabled={isLoading || success}
              className="w-full"
            >
              Volver al login normal
            </Button>
          </div>

          <div className="text-xs text-muted-foreground text-center space-y-1">
            <p>⚠️ Solo disponible en desarrollo local</p>
            <p>Requiere ENABLE_DEV_MODE=true en el backend</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
