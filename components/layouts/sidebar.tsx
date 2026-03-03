"use client";

import Image from "next/image";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import { SidebarMenu } from "./sidebar-menu";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function Sidebar() {
  const { isCollapsed, toggleCollapsed } = useSidebar();

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 ease-in-out h-screen sticky top-0",
        isCollapsed ? "w-[70px]" : "w-[250px]"
      )}
    >
      {/* Logo + Collapse toggle */}
      <div
        className={cn(
          "flex items-center justify-between h-16 px-4 shrink-0",
          isCollapsed && "justify-center"
        )}
      >
        {isCollapsed ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground"
                onClick={toggleCollapsed}
              >
                <PanelLeft className="h-4 w-4" />
                <span className="sr-only">Expandir sidebar</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              Expandir
            </TooltipContent>
          </Tooltip>
        ) : (
          <>
            <div className="flex items-center gap-3">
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
            
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground shrink-0"
                  onClick={toggleCollapsed}
                >
                  <PanelLeftClose className="h-4 w-4" />
                  <span className="sr-only">Colapsar sidebar</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                Colapsar
              </TooltipContent>
            </Tooltip>
          </>
        )}
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Menu */}
      <div className="flex-1 overflow-y-auto py-4">
        <SidebarMenu />
      </div>
    </aside>
  );
}
