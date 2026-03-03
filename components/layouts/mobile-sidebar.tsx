"use client";

import Image from "next/image";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useSidebar } from "@/hooks/use-sidebar";
import { SidebarMenu } from "./sidebar-menu";
import { UserMenu } from "./user-menu";
import { Separator } from "@/components/ui/separator";

export function MobileSidebar() {
  const { isMobileOpen, toggleMobile, closeMobile } = useSidebar();

  return (
    <Sheet open={isMobileOpen} onOpenChange={(open) => !open && closeMobile()}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-9 w-9"
          onClick={toggleMobile}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Abrir menú</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px] p-0 bg-sidebar">
        {/* Logo */}
        <div className="flex items-center h-16 px-4 gap-3">
          <Image
            src="/media/logos/sm-icon.svg"
            alt="SM"
            width={32}
            height={32}
            className="dark:hidden"
          />
          <Image
            src="/media/logos/sm-icon-dark.svg"
            alt="SM"
            width={32}
            height={32}
            className="hidden dark:block"
          />
          <span className="text-lg font-semibold leading-tight">Gestión de servidores</span>
        </div>

        <Separator className="bg-sidebar-border" />

        {/* Menu */}
        <div className="flex-1 overflow-y-auto py-4" onClick={closeMobile}>
          <SidebarMenu />
        </div>

        <Separator className="bg-sidebar-border" />

        {/* User */}
        <div className="p-3">
          <UserMenu variant="sidebar" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
