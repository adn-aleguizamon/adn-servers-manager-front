"use client";

import { MobileSidebar } from "./mobile-sidebar";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { Separator } from "@/components/ui/separator";
import { RealtimeIndicator } from "@/components/common/realtime-indicator";

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 md:px-6">
      {/* Mobile hamburger */}
      <MobileSidebar />

      {/* Title */}
      <div className="flex-1">
        <h1 className="text-base sm:text-lg font-semibold">SM - Gestión de servidores</h1>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2">
        <RealtimeIndicator />
        <Separator orientation="vertical" className="h-6 hidden sm:block" />
        <ThemeToggle />
        <Separator orientation="vertical" className="h-6 hidden lg:block" />
        <div className="hidden lg:block">
          <UserMenu variant="header" />
        </div>
      </div>
    </header>
  );
}
