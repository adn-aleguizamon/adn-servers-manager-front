"use client";

import { LogOut, User, ChevronUp } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import { useAuth } from "@/hooks/use-auth";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";

interface UserMenuProps {
  variant?: "sidebar" | "header";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function UserMenu({ variant = "sidebar" }: UserMenuProps) {
  const { isCollapsed } = useSidebar();
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 px-3 py-2.5">
        <Skeleton className="h-8 w-8 rounded-full" />
        {!isCollapsed && <Skeleton className="h-4 w-24" />}
      </div>
    );
  }

  if (!user) return null;

  const initials = getInitials(user.name);

  const handleLogout = async () => {
    await logout();
  };

  const trigger = (
    <DropdownMenuTrigger asChild>
      <Button
        variant="ghost"
        className={cn(
          "w-full justify-start gap-3 px-3 py-2.5 h-auto",
          variant === "header" && "w-auto px-2"
        )}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold">
          {initials}
        </div>
        {(!isCollapsed || variant === "header") && (
          <>
            <div className="flex flex-col items-start text-left">
              <span className="text-sm font-medium leading-none">
                {user.name}
              </span>
              {variant === "sidebar" && (
                <span className="text-xs text-muted-foreground mt-0.5">
                  {user.email}
                </span>
              )}
            </div>
            <ChevronUp className="ml-auto h-4 w-4 text-muted-foreground" />
          </>
        )}
      </Button>
    </DropdownMenuTrigger>
  );

  const menu = (
    <DropdownMenu>
      {isCollapsed && variant === "sidebar" ? (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{trigger}</TooltipTrigger>
          <TooltipContent side="right" sideOffset={10}>
            {user.name}
          </TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <DropdownMenuContent
        align={variant === "header" ? "end" : "start"}
        side={variant === "sidebar" ? "top" : "bottom"}
        className="w-56"
      >
        <DropdownMenuLabel>
          <div className="flex flex-col">
            <span>{user.name}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {user.email}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <User className="mr-2 h-4 w-4" />
          Perfil
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return menu;
}
