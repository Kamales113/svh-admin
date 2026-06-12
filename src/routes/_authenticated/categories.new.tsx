import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, apiErrorMessage } from "@/lib/api";
import {
  CategoryForm,
  buildCategoryFormData,
  type CategoryFormValues,
} from "@/components/categories/CategoryForm";

export const Route = createFileRoute("/_authenticated/categories/new")({
  component: NewCategory,
});

function NewCategory() {
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories?all=true");
      return res.data;
    },
  });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: (v: CategoryFormValues) =>
      api.post("/categories", buildCategoryFormData(v), {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category created");
      navigate({ to: "/categories" });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  return (
    <div className="h-full flex flex-col min-h-0 gap-3">
      <h2 className="shrink-0 text-xl font-semibold text-primary">New Category</h2>
      <div className="flex-1 min-h-0 overflow-auto scroll-area-y pr-1">
        <div className="max-w-3xl">
          <CategoryForm
            submitting={m.isPending}
            existingCategories={
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              categoriesResponse?.data?.map((c: any) => ({
                id: c.id,
                name: c.name,
                display_order: c.display_order,
              })) ?? []
            }
            onSubmit={(v) => m.mutate(v)}
            onCancel={() => navigate({ to: "/categories" })}
          />
        </div>
      </div>
    </div>
  );
}
