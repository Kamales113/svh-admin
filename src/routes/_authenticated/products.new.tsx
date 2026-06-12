import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, apiErrorMessage } from "@/lib/api";
import {
  ProductForm,
  buildProductFormData,
  type ProductFormValues,
} from "@/components/products/ProductForm";

export const Route = createFileRoute("/_authenticated/products/new")({
  component: NewProduct,
});

function NewProduct() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: (v: ProductFormValues) =>
      api.post("/products", buildProductFormData(v), {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product created");
      navigate({ to: "/products" });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });
  return (
    <div className="h-full flex flex-col min-h-0 gap-3">
      <h2 className="shrink-0 text-xl font-semibold text-primary">New Product</h2>
      <div className="flex-1 min-h-0 overflow-auto scroll-area-y pr-1">
        <div className="max-w-5xl">
          <ProductForm
            submitting={m.isPending}
            onSubmit={(v) => m.mutate(v)}
            onCancel={() => navigate({ to: "/products" })}
          />
        </div>
      </div>
    </div>
  );
}
