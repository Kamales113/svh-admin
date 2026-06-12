import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Eye } from "lucide-react";

import { api, apiErrorMessage } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EnquiryStatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";

export const Route = createFileRoute("/_authenticated/enquiries")({
  component: Enquiries,
});

type EnquiryType = "general" | "product";
type EnquiryStatus = "new" | "contacted" | "quotation_sent" | "closed";

interface Enquiry {
  id: string;
  enquiry_type: EnquiryType;
  name: string;
  email?: string | null;
  phone: string;
  message?: string | null;
  category_id?: string | null;
  product_id?: string | null;
  quantity?: string | null;
  delivery_location?: string | null;
  status: EnquiryStatus;
  created_at: string;
  categories?: { id: string; name: string } | null;
  products?: { id: string; name: string } | null;
}

const STATUS_OPTIONS: EnquiryStatus[] = ["new", "contacted", "quotation_sent", "closed"];
const formatEnquiryId = (id: string) => `#${id.slice(0, 8).toUpperCase()}`;

function Enquiries() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"all" | EnquiryType>("all");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Enquiry | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["enquiries", { tab, page }],
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const params: Record<string, any> = { page, limit: 20 };
      if (tab !== "all") params.enquiry_type = tab;
      const { data } = await api.get("/enquiries", { params });
      return data as {
        data: Enquiry[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: EnquiryStatus }) =>
      api.patch(`/enquiries/${id}/status`, { status }),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["enquiries"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      toast.success("Status updated");
      if (viewing && viewing.id === vars.id) {
        setViewing({ ...viewing, status: vars.status });
      }
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  const items = data?.data ?? [];

  return (
    <div className="h-full flex flex-col min-h-0 gap-3">
      <Tabs
        value={tab}
        onValueChange={(v) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setTab(v as any);
          setPage(1);
        }}
        className="shrink-0"
      >
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="product">Product</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-auto scroll-area-y">
          <Table>
            <TableHeader className="sticky top-0 bg-muted/60 backdrop-blur z-10">
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Phone</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden lg:table-cell">Category</TableHead>
                <TableHead className="hidden lg:table-cell">Product</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                [...Array(8)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={9}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading &&
                items.map((e) => (
                  <TableRow key={e.id} className="hover:bg-accent/40">
                    <TableCell className="font-mono font-semibold text-primary text-xs">
                      {formatEnquiryId(e.id)}
                    </TableCell>
                    <TableCell className="font-medium">
                      <div>{e.name}</div>
                      <div className="sm:hidden text-xs text-muted-foreground">{e.phone}</div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{e.phone}</TableCell>
                    <TableCell className="hidden md:table-cell capitalize">
                      {e.enquiry_type}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {e.categories?.name ?? "—"}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {e.products?.name ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={e.status}
                        onValueChange={(v) =>
                          updateStatus.mutate({ id: e.id, status: v as EnquiryStatus })
                        }
                      >
                        <SelectTrigger className="h-8 w-36 bg-card">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s} className="capitalize">
                              {s.replace("_", " ")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                      {new Date(e.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => setViewing(e)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          {!isLoading && items.length === 0 && (
            <EmptyState title="No enquiries" description="No enquiries match this view." />
          )}
        </div>
        <div className="shrink-0 border-t px-4 bg-muted/30">
          <Pagination
            page={data?.page ?? 1}
            totalPages={data?.totalPages ?? 1}
            total={data?.total ?? 0}
            onChange={setPage}
          />
        </div>
      </Card>

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-lg">
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  Enquiry Details
                  <EnquiryStatusBadge status={viewing.status} />
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 text-sm max-h-[70vh] overflow-y-auto scroll-area-y pr-2">
                <Row label="Enquiry ID" value={formatEnquiryId(viewing.id)} />
                <Row label="Name" value={viewing.name} />
                {viewing.email && <Row label="Email" value={viewing.email} />}
                <Row label="Phone" value={viewing.phone} />
                <Row label="Type" value={viewing.enquiry_type} />
                {viewing.enquiry_type === "product" && (
                  <>
                    <Row label="Category" value={viewing.categories?.name ?? "—"} />
                    <Row label="Product" value={viewing.products?.name ?? "—"} />
                    <Row label="Quantity" value={viewing.quantity ?? "—"} />
                    <Row label="Delivery Location" value={viewing.delivery_location ?? "—"} />
                  </>
                )}
                {viewing.message && <Row label="Message" value={viewing.message} />}
                <div className="pt-2">
                  <label className="text-xs uppercase tracking-wide text-muted-foreground">
                    Update Status
                  </label>
                  <Select
                    value={viewing.status}
                    onValueChange={(v) =>
                      updateStatus.mutate({
                        id: viewing.id,
                        status: v as EnquiryStatus,
                      })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((s) => (
                        <SelectItem key={s} value={s} className="capitalize">
                          {s.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="capitalize-first whitespace-pre-wrap">{value}</div>
    </div>
  );
}
