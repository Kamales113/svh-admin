import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, Search, Power, ImageIcon, Eye } from "lucide-react";

import { api, apiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ActiveBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { Pagination } from "@/components/common/Pagination";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const Route = createFileRoute("/_authenticated/products/")({
  component: ProductsList,
});

interface ProductImage {
  id: string;
  image_url: string;
  is_primary: boolean;
}
interface Product {
  id: string;
  name: string;
  brand_name?: string | null;
  short_description?: string | null;
  description?: string | null;
  uses?: string[] | null;
  benefits?: string[] | null;
  applications?: string[] | null;
  suitable_projects?: string[] | null;
  is_active: boolean;
  created_at: string;
  categories?: { id: string; name: string } | null;
  product_images?: ProductImage[];
}

function ProductsList() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);

  const { data: categories } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: async () => {
      const { data } = await api.get("/categories", { params: { all: true } });
      return data.data as Array<{ id: string; name: string }>;
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["products", { page, search, categoryId, status }],
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const params: Record<string, any> = { page, limit: 20 };
      if (search) params.search = search;
      if (categoryId !== "all") params.category_id = categoryId;
      if (status !== "all") params.is_active = status === "active";
      const { data } = await api.get("/products", { params });
      return data as {
        data: Product[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      };
    },
  });

  const toggleM = useMutation({
    mutationFn: (id: string) => api.patch(`/products/${id}/toggle`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product status updated");
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  const deleteM = useMutation({
    mutationFn: (id: string) => api.delete(`/products/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted");
      setConfirmDelete(null);
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  const items = data?.data ?? [];

  return (
    <div className="h-full flex flex-col min-h-0 gap-3">
      <div className="shrink-0 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 bg-card"
            />
          </div>
          <Select
            value={categoryId}
            onValueChange={(v) => {
              setCategoryId(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-48 bg-card">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-36 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => navigate({ to: "/products/new" })} className="shrink-0">
          <Plus className="h-4 w-4 mr-1" /> Add Product
        </Button>
      </div>

      <Card className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-auto scroll-area-y">
          <Table>
            <TableHeader className="sticky top-0 bg-muted/60 backdrop-blur z-10">
              <TableRow>
                <TableHead className="w-16">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden lg:table-cell">Brand</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading &&
                [...Array(8)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={7}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              {!isLoading &&
                items.map((p) => {
                  const primary =
                    p.product_images?.find((i) => i.is_primary) ?? p.product_images?.[0];
                  return (
                    <TableRow key={p.id} className="hover:bg-accent/40">
                      <TableCell>
                        {primary ? (
                          <img
                            src={primary.image_url}
                            alt={p.name}
                            className="h-10 w-10 rounded object-cover border"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded bg-muted flex items-center justify-center text-muted-foreground">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div>{p.name}</div>
                        <div className="md:hidden text-xs text-muted-foreground">
                          {p.categories?.name ?? "—"}
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {p.categories?.name ?? "—"}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">{p.brand_name ?? "—"}</TableCell>
                      <TableCell>
                        <ActiveBadge active={p.is_active} />
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {new Date(p.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setViewing(p)}
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleM.mutate(p.id)}
                            title={p.is_active ? "Deactivate" : "Activate"}
                          >
                            <Power className="h-4 w-4" />
                          </Button>
                          <Button asChild variant="ghost" size="icon" title="Edit">
                            <Link to="/products/$id/edit" params={{ id: p.id }}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setConfirmDelete(p)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
          {!isLoading && items.length === 0 && (
            <EmptyState title="No products" description="Add your first product." />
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

      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{confirmDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => confirmDelete && deleteM.mutate(confirmDelete.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {viewing && (
            <>
              <SheetHeader>
                <SheetTitle>{viewing.name}</SheetTitle>
              </SheetHeader>
              <div className="p-4 space-y-4">
                {!!viewing.product_images?.length && (
                  <div className="grid grid-cols-3 gap-2">
                    {viewing.product_images.map((img) => (
                      <img
                        key={img.id}
                        src={img.image_url}
                        className="h-24 w-full object-cover rounded border"
                      />
                    ))}
                  </div>
                )}
                <DetailRow label="Category" value={viewing.categories?.name ?? "—"} />
                <DetailRow label="Brand" value={viewing.brand_name ?? "—"} />
                {viewing.short_description && (
                  <DetailRow label="Short Description" value={viewing.short_description} />
                )}
                {viewing.description && (
                  <DetailRow label="Description" value={viewing.description} />
                )}
                <ListSection label="Uses" items={viewing.uses} />
                <ListSection label="Benefits" items={viewing.benefits} />
                <ListSection label="Applications" items={viewing.applications} />
                <ListSection label="Suitable Projects" items={viewing.suitable_projects} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="text-sm mt-0.5 whitespace-pre-wrap">{value}</div>
    </div>
  );
}

function ListSection({ label, items }: { label: string; items?: string[] | null }) {
  if (!items?.length) return null;
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <ul className="list-disc pl-5 text-sm mt-1 space-y-0.5">
        {items.map((i, idx) => (
          <li key={idx}>{i}</li>
        ))}
      </ul>
    </div>
  );
}
