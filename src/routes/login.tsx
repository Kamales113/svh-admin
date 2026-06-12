import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { loginRequest } from "@/lib/auth";
import { apiErrorMessage } from "@/lib/api";
import svhLogo from "@/assets/SVH-logo.png";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/login")({
  ssr: false,
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem("hw_admin_token")) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      await loginRequest(values.email, values.password);
      toast.success("Welcome back!");
      navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-1 relative bg-primary text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,var(--color-brand-gold),transparent_60%)]" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-md bg-white p-1 shadow-lg">
              <img src={svhLogo} alt="SVH" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="text-2xl font-extrabold tracking-wide text-brand-gold">SVH</div>
              <div className="text-xs uppercase tracking-[0.2em] opacity-80">
                Hardware Materials
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-4xl font-bold leading-tight">
              Build with <span className="text-brand-gold">confidence.</span>
            </h2>
            <p className="mt-3 max-w-md opacity-85">
              Manage your construction materials catalog, customer enquiries, and inventory from one
              streamlined admin portal.
            </p>
          </div>
          <div className="text-xs opacity-70">© {new Date().getFullYear()} SVH Hardware</div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-muted/40 scroll-area-y">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-6 lg:hidden">
            <div className="h-16 w-16 rounded-md bg-white p-1 shadow mb-3">
              <img src={svhLogo} alt="SVH" className="h-full w-full object-contain" />
            </div>
            <h1 className="text-2xl font-extrabold text-primary tracking-wide">SVH Admin</h1>
            <p className="text-sm text-muted-foreground">Hardware Materials Portal</p>
          </div>
          <Card className="border-2">
            <CardContent className="p-6 md:p-8">
              <div className="mb-6 hidden lg:block">
                <h1 className="text-2xl font-bold">Welcome back</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Sign in to manage your hardware store
                </p>
              </div>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@svh.com"
                    {...form.register("email")}
                  />
                  {form.formState.errors.email && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    {...form.register("password")}
                  />
                  {form.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.password.message}
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Sign In
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
