"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  const router = useRouter();
  const enableDevMode = process.env.NEXT_PUBLIC_ENABLE_DEV_MODE === 'true';

  useEffect(() => {
    if (!enableDevMode) {
      window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`;
    }
  }, [enableDevMode]);

  if (enableDevMode) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center gap-6 p-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold">Modo de Desarrollo</h1>
            <p className="text-sm text-muted-foreground">
              Elige cómo deseas iniciar sesión
            </p>
          </div>
          
          <div className="w-full space-y-3">
            <Button
              onClick={() => router.push('/dev-login')}
              className="w-full"
              size="lg"
              variant="default"
            >
              🔓 Login de Desarrollo (Sin SSO)
            </Button>
            
            <Button
              onClick={() => {
                window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`;
              }}
              className="w-full"
              size="lg"
              variant="outline"
            >
              🔐 Login con SSO
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            El login de desarrollo solo funciona si ENABLE_DEV_MODE=true en el backend
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          Redirigiendo al inicio de sesión...
        </p>
      </div>
    </div>
  );
}
