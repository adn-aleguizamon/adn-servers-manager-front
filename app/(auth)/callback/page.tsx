"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

export default function CallbackPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      // El backend ya guardó las cookies cuando redirigió aquí
      // Solo necesitamos limpiar la URL y cargar el usuario
      
      // Clean URL to remove any query params from browser history
      window.history.replaceState({}, "", "/callback");

      try {
        // Wait for user data to be fetched with the cookies from backend
        await refreshUser();

        // Small delay to ensure everything is ready
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Redirect to snapshots
        window.location.href = "/snapshots";
      } catch (error) {
        console.error("Error during callback:", error);
        router.push("/signin");
      }
    };
    handleCallback();
  }, [refreshUser, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Iniciando sesión...</p>
      </div>
    </div>
  );
}
