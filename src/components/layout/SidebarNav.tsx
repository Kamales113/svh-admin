import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Tags, Package, MessageSquare, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout, useAuth } from "@/lib/auth";
import svhLogo from "@/assets/SVH-logo.png";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/products", label: "Products", icon: Package },
  { to: "/enquiries", label: "Enquiries", icon: MessageSquare },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();

  return (
    <div className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-5 h-20 border-b border-sidebar-border">
        <div className="h-12 w-12 shrink-0 rounded-md bg-white/95 p-1 flex items-center justify-center shadow">
          <img src={svhLogo} alt="SVH" className="h-full w-full object-contain" />
        </div>
        <div className="min-w-0">
          <div className="font-bold leading-tight tracking-wide text-brand-gold">SVH</div>
          <div className="text-[11px] text-sidebar-foreground/70 leading-tight">
            Hardware & Materials
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 scroll-area-y">
        {items.map((item) => {
          const active = pathname === item.to || pathname.startsWith(item.to + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-all",
                active
                  ? "bg-brand-gold text-brand-gold-foreground font-semibold shadow-sm"
                  : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-transform",
                  active ? "" : "group-hover:scale-110",
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="px-3 py-2 mb-2">
          <div className="text-sm font-medium truncate">{user?.name ?? "Admin"}</div>
          <div className="text-xs text-sidebar-foreground/60 truncate">{user?.email}</div>
        </div>
        <button
          onClick={() => {
            logout();
            onNavigate?.();
          }}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );
}
