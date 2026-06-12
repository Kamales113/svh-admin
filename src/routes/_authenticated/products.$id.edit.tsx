import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, apiErrorMessage } from "@/lib/api";
import {
  ProductForm,
  buildProductFormData,
  type ProductFormValues,
} from "@/components/products/ProductForm";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/products/$id/edit")({
  component: EditProduct,
});

function EditProduct() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data } = await api.get(`/products/${id}`);
      return data.data;
    },
  });

  const m = useMutation({
    mutationFn: (v: ProductFormValues) =>
      api.put(`/products/${id}`, buildProductFormData(v), {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product", id] });
      toast.success("Product updated");
      navigate({ to: "/products" });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  if (isLoading || !data) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="h-full flex flex-col min-h-0 gap-3">
      <h2 className="shrink-0 text-xl font-semibold text-primary">Edit Product</h2>
      <div className="flex-1 min-h-0 overflow-auto scroll-area-y pr-1">
        <div className="max-w-5xl">
          <ProductForm
            productId={id}
            existingImages={data.product_images ?? []}
            initial={{
              category_id: data.category_id,
              name: data.name,
              brand_name: data.brand_name ?? "",
              short_description: data.short_description ?? "",
              description: data.description ?? "",
              uses: data.uses ?? [],
              benefits: data.benefits ?? [],
              applications: data.applications ?? [],
              suitable_projects: data.suitable_projects ?? [],
              is_active: !!data.is_active,
            }}
            submitting={m.isPending}
            onSubmit={(v) => m.mutate(v)}
            onCancel={() => navigate({ to: "/products" })}
          />
        </div>
      </div>
    </div>
  );
}
