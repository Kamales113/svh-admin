import { useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth, logout } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { LogOut, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { SidebarNav } from "./SidebarNav";
import svhLogo from "@/assets/SVH-logo.png";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/categories": "Categories",
  "/products": "Products",
  "/enquiries": "Enquiries",
};

export function Topbar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const title = Object.entries(titles).find(([k]) => pathname.startsWith(k))?.[1] ?? "Admin";
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="h-16 shrink-0 border-b bg-card/95 backdrop-blur flex items-center justify-between px-3 md:px-6 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile menu */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 bg-sidebar border-r-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarNav onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Mobile mini brand */}
        <div className="flex md:hidden items-center gap-2 min-w-0">
          <img src={svhLogo} alt="SVH" className="h-8 w-8 object-contain" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-primary leading-tight">SVH</div>
            <div className="text-[10px] text-muted-foreground leading-tight truncate">{title}</div>
          </div>
        </div>

        <h1 className="hidden md:block text-lg font-semibold truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end leading-tight">
          <span className="text-sm font-medium truncate max-w-[160px]">{user?.name}</span>
          <span className="text-xs text-muted-foreground truncate max-w-[200px]">
            {user?.email}
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4 sm:mr-1" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
