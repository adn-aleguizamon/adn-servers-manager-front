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
      const params = new URLSearchParams(window.location.search);
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      const expiresIn = params.get("expires_in");

      if (accessToken && refreshToken) {
        try {
          // Set tokens as cookies on the frontend domain via API route
          const response = await fetch("/api/auth/set-tokens", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              access_token: accessToken,
              refresh_token: refreshToken,
              expires_in: expiresIn,
            }),
          });

          if (!response.ok) {
            console.error("Failed to set tokens");
            router.push("/signin");
            return;
          }

          // Clean URL to remove tokens from browser history
          window.history.replaceState({}, "", "/callback");

          // Wait for user data to be fetched with the new tokens
          await refreshUser();

          // Small delay to ensure cookies are properly set in the browser
          await new Promise((resolve) => setTimeout(resolve, 100));

          // Use window.location.href instead of router.push to force full page reload
          // This ensures cookies are available to the middleware on the server
          window.location.href = "/snapshots";
        } catch (error) {
          console.error("Error during callback:", error);
          router.push("/signin");
        }
      } else {
        // No tokens in URL, redirect to signin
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
