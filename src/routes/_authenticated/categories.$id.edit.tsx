import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, apiErrorMessage } from "@/lib/api";
import {
  CategoryForm,
  buildCategoryFormData,
  type CategoryFormValues,
} from "@/components/categories/CategoryForm";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/categories/$id/edit")({
  component: EditCategory,
});

function EditCategory() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["category", id],
    queryFn: async () => {
      const { data } = await api.get(`/categories/${id}`);
      return data.data;
    },
  });

  const m = useMutation({
    mutationFn: (v: CategoryFormValues) =>
      api.put(`/categories/${id}`, buildCategoryFormData(v), {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      qc.invalidateQueries({ queryKey: ["category", id] });
      toast.success("Category updated");
      navigate({ to: "/categories" });
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  if (isLoading || !data) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="h-full flex flex-col min-h-0 gap-3">
      <h2 className="shrink-0 text-xl font-semibold text-primary">Edit Category</h2>
      <div className="flex-1 min-h-0 overflow-auto scroll-area-y pr-1">
        <div className="max-w-3xl">
          <CategoryForm
            initial={{
              name: data.name,
              description: data.description ?? "",
              display_order: data.display_order ?? 0,
              is_active: !!data.is_active,
            }}
            initialImageUrl={data.image_url}
            submitting={m.isPending}
            onSubmit={(v) => m.mutate(v)}
            onCancel={() => navigate({ to: "/categories" })}
          />
        </div>
      </div>
    </div>
  );
}
