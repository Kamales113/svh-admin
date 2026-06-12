import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { Topbar } from "@/components/layout/Topbar";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: ({ location }) => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem("hw_admin_token")) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      throw redirect({ to: "/login", search: { redirect: location.href } as any });
    }
  },
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="h-screen w-screen flex bg-muted/40 overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0 h-screen">
        <Topbar />
        <main className="flex-1 min-h-0 overflow-hidden p-3 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
