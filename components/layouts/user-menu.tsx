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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface UserMenuProps {
  variant?: "sidebar" | "header";
}

// Placeholder user data — will be replaced by SSO auth context
const mockUser = {
  name: "Usuario ADN",
  email: "usuario@adn.com",
  initials: "UA",
};

export function UserMenu({ variant = "sidebar" }: UserMenuProps) {
  const { isCollapsed } = useSidebar();

  const handleLogout = () => {
    // Placeholder — will redirect to SSO logout
    console.log("Logout");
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
          {mockUser.initials}
        </div>
        {(!isCollapsed || variant === "header") && (
          <>
            <div className="flex flex-col items-start text-left">
              <span className="text-sm font-medium leading-none">
                {mockUser.name}
              </span>
              {variant === "sidebar" && (
                <span className="text-xs text-muted-foreground mt-0.5">
                  {mockUser.email}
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
            {mockUser.name}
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
            <span>{mockUser.name}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {mockUser.email}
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
