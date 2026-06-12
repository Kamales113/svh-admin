import { SidebarNav } from "./SidebarNav";

export function AppSidebar() {
  return (
    <aside className="hidden md:flex w-64 shrink-0 h-screen">
      <SidebarNav />
    </aside>
  );
}
