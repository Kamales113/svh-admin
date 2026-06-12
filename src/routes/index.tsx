import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("hw_admin_token");
    throw redirect({ to: token ? "/dashboard" : "/login" });
  },
  component: () => null,
});
