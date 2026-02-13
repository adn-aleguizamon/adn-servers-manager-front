"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function SignInPage() {
  useEffect(() => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`;
  }, []);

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
