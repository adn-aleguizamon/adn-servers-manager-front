"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Camera,
  Server,
  Database,
  Container,
  HardDrive,
  Activity,
  FileCheck,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const menuSections = [
  {
    title: "SERVIDORES",
    items: [
      {
        label: "Servidores ADN",
        href: "/servers",
        icon: Server,
      },
    ],
  },
  {
    title: "CONTENEDORES MARIADB",
    items: [
      {
        label: "Contenedores",
        href: "/containers",
        icon: Database,
      },
      {
        label: "Desplegar en Lote",
        href: "/container-creation",
        icon: Container,
      },
    ],
  },
  {
    title: "BACKUP MANAGER",
    items: [
      {
        label: "Dashboard",
        href: "/backup-manager",
        icon: BarChart3,
      },
      {
        label: "Servidores de BD",
        href: "/backup-manager/database-servers",
        icon: HardDrive,
      },
      {
        label: "Bases de Datos",
        href: "/backup-manager/databases",
        icon: Database,
      },
      {
        label: "Inventario Diario",
        href: "/backup-manager/inventory",
        icon: FileCheck,
      },
      {
        label: "Logs de Backup",
        href: "/backup-manager/backup-logs",
        icon: Activity,
      },
      {
        label: "Logs de Salud",
        href: "/backup-manager/health-logs",
        icon: Activity,
      },
      {
        label: "Alertas",
        href: "/backup-manager/alerts",
        icon: AlertTriangle,
      },
    ],
  },
  {
    title: "NETCUP",
    items: [
      {
        label: "Snapshots",
        href: "/snapshots",
        icon: Camera,
      },
    ],
  },
];

export function SidebarMenu() {
  const pathname = usePathname();
  const { isCollapsed } = useSidebar();

  return (
    <nav className="flex flex-col gap-4 px-3">
      {menuSections.map((section) => (
        <div key={section.title} className="flex flex-col gap-1">
          {!isCollapsed && (
            <h3 className="px-3 text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-1">
              {section.title}
            </h3>
          )}
          {section.items.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/backup-manager' && pathname.startsWith(item.href));
            const Icon = item.icon;

            const linkContent = (
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </Link>
            );

            if (isCollapsed) {
              return (
                <Tooltip key={item.href} delayDuration={0}>
                  <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                  <TooltipContent side="right" sideOffset={10}>
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return <div key={item.href}>{linkContent}</div>;
          })}
        </div>
      ))}
    </nav>
  );
}
