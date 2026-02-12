"use client";

import Image from "next/image";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import { SidebarMenu } from "./sidebar-menu";
import { UserMenu } from "./user-menu";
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
      {/* Logo */}
      <div
        className={cn(
          "flex items-center h-16 px-4 shrink-0",
          isCollapsed ? "justify-center" : "gap-3"
        )}
      >
        {isCollapsed ? (
          <Image
            src="/media/logos/adn-icon.svg"
            alt="ADN Software"
            width={32}
            height={32}
            className="dark:brightness-110"
          />
        ) : (
          <Image
            src="/media/logos/adn-logo.svg"
            alt="ADN Software"
            width={150}
            height={32}
            className="dark:brightness-110"
          />
        )}
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Menu */}
      <div className="flex-1 overflow-y-auto py-4">
        <SidebarMenu />
      </div>

      <Separator className="bg-sidebar-border" />

      {/* User + Collapse toggle */}
      <div className="shrink-0 p-3">
        <UserMenu variant="sidebar" />
      </div>

      <Separator className="bg-sidebar-border" />

      <div className="shrink-0 p-2 flex justify-center">
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground"
              onClick={toggleCollapsed}
            >
              {isCollapsed ? (
                <PanelLeft className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
              <span className="sr-only">
                {isCollapsed ? "Expandir sidebar" : "Colapsar sidebar"}
              </span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={10}>
            {isCollapsed ? "Expandir" : "Colapsar"}
          </TooltipContent>
        </Tooltip>
      </div>
    </aside>
  );
}
