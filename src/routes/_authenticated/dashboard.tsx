import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EnquiryStatusBadge, ActiveBadge } from "@/components/common/StatusBadge";
import {
  Tags,
  Package,
  MessageSquare,
  CheckCircle2,
  Send,
  Phone,
  Inbox,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

interface Summary {
  categories: { total: number; active: number; inactive: number };
  products: { total: number; active: number; inactive: number };
  enquiries: {
    total: number;
    new: number;
    contacted: number;
    quotation_sent: number;
    closed: number;
  };
  recentEnquiries: Array<{
    id: string;
    name: string;
    phone: string;
    enquiry_type: string;
    status: string;
    created_at: string;
    products?: { name: string } | null;
    categories?: { name: string } | null;
  }>;
}

function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: async () => {
      const { data } = await api.get("/dashboard/summary");
      return data.data as Summary;
    },
  });

  const recentProducts = useQuery({
    queryKey: ["recent-products"],
    queryFn: async () => {
      const { data } = await api.get("/products", {
        params: { page: 1, limit: 5 },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return data.data as any[];
    },
  });

  return (
    <div className="h-full flex flex-col min-h-0 gap-4">
      <div className="shrink-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
        <StatCard
          label="Categories"
          value={data?.categories.total}
          loading={isLoading}
          icon={<Tags className="h-4 w-4" />}
        />
        <StatCard
          label="Active Cat."
          value={data?.categories.active}
          loading={isLoading}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tint="emerald"
        />
        <StatCard
          label="Products"
          value={data?.products.total}
          loading={isLoading}
          icon={<Package className="h-4 w-4" />}
        />
        <StatCard
          label="Active Prod."
          value={data?.products.active}
          loading={isLoading}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tint="emerald"
        />
        <StatCard
          label="Enquiries"
          value={data?.enquiries.total}
          loading={isLoading}
          icon={<MessageSquare className="h-4 w-4" />}
          tint="gold"
        />
        <StatCard
          label="New"
          value={data?.enquiries.new}
          loading={isLoading}
          icon={<Inbox className="h-4 w-4" />}
          tint="blue"
        />
        <StatCard
          label="Contacted"
          value={data?.enquiries.contacted}
          loading={isLoading}
          icon={<Phone className="h-4 w-4" />}
          tint="amber"
        />
        <StatCard
          label="Quoted"
          value={data?.enquiries.quotation_sent}
          loading={isLoading}
          icon={<Send className="h-4 w-4" />}
          tint="purple"
        />
        <StatCard
          label="Closed"
          value={data?.enquiries.closed}
          loading={isLoading}
          icon={<XCircle className="h-4 w-4" />}
        />
      </div>

      <div className="flex-1 min-h-0 grid lg:grid-cols-2 gap-4">
        <Card className="flex flex-col min-h-0 overflow-hidden">
          <CardHeader className="shrink-0 py-3 border-b bg-muted/30">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-primary">
              Recent Enquiries
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 min-h-0 scroll-area-y">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  [...Array(4)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={3}>
                        <Skeleton className="h-5 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}
                {data?.recentEnquiries.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <div className="font-medium">{e.name}</div>
                      <div className="text-xs text-muted-foreground">{e.phone}</div>
                    </TableCell>
                    <TableCell className="capitalize">{e.enquiry_type}</TableCell>
                    <TableCell>
                      <EnquiryStatusBadge status={e.status} />
                    </TableCell>
                  </TableRow>
                ))}
                {!isLoading && !data?.recentEnquiries.length && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
                      No enquiries yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="flex flex-col min-h-0 overflow-hidden">
          <CardHeader className="shrink-0 py-3 border-b bg-muted/30">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-primary">
              Recent Products
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 min-h-0 scroll-area-y">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentProducts.isLoading &&
                  [...Array(4)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={3}>
                        <Skeleton className="h-5 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}
                {recentProducts.data?.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.brand_name}</div>
                    </TableCell>
                    <TableCell>{p.categories?.name ?? "—"}</TableCell>
                    <TableCell>
                      <ActiveBadge active={!!p.is_active} />
                    </TableCell>
                  </TableRow>
                ))}
                {!recentProducts.isLoading && !recentProducts.data?.length && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground py-6">
                      No products yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  loading,
  icon,
  tint,
}: {
  label: string;
  value?: number;
  loading?: boolean;
  icon?: ReactNode;
  tint?: "emerald" | "blue" | "amber" | "purple" | "gold";
}) {
  const tints: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
    gold: "bg-[color:var(--brand-gold)]/20 text-primary",
  };
  return (
    <Card className="overflow-hidden border-l-4 border-l-primary/70 hover:border-l-[color:var(--brand-gold)] transition-colors">
      <CardContent className="p-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground truncate">
            {label}
          </div>
          {loading ? (
            <Skeleton className="h-6 w-12 mt-1.5" />
          ) : (
            <div className="text-xl font-extrabold mt-0.5 text-foreground">{value ?? 0}</div>
          )}
        </div>
        <div
          className={`h-9 w-9 shrink-0 rounded-md flex items-center justify-center ${
            tint ? tints[tint] : "bg-primary/10 text-primary"
          }`}
        >
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
