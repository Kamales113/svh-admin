import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, Upload, X, Star } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiErrorMessage } from "@/lib/api";
import { toast } from "sonner";

export interface ExistingImage {
  id: string;
  image_url: string;
  is_primary: boolean;
}

export interface ProductFormValues {
  category_id: string;
  name: string;
  brand_name: string;
  short_description: string;
  description: string;
  uses: string[];
  benefits: string[];
  applications: string[];
  suitable_projects: string[];
  is_active: boolean;
  images: File[];
}

function ArrayField({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="space-y-2">
        {values.map((val, i) => (
          <div key={i} className="flex gap-2">
            <Input
              value={val}
              onChange={(e) => {
                const next = [...values];
                next[i] = e.target.value;
                onChange(next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onChange(values.filter((_, idx) => idx !== i))}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...values, ""])}>
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </div>
    </div>
  );
}

export function ProductForm({
  initial,
  productId,
  existingImages,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<ProductFormValues>;
  productId?: string;
  existingImages?: ExistingImage[];
  submitting?: boolean;
  onSubmit: (v: ProductFormValues) => void;
  onCancel: () => void;
}) {
  const qc = useQueryClient();
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [brandName, setBrandName] = useState(initial?.brand_name ?? "");
  const [shortDesc, setShortDesc] = useState(initial?.short_description ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [uses, setUses] = useState<string[]>(initial?.uses ?? []);
  const [benefits, setBenefits] = useState<string[]>(initial?.benefits ?? []);
  const [applications, setApplications] = useState<string[]>(initial?.applications ?? []);
  const [suitable, setSuitable] = useState<string[]>(initial?.suitable_projects ?? []);
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: async () => {
      const { data } = await api.get("/categories", { params: { all: true } });
      return data.data as Array<{ id: string; name: string }>;
    },
  });

  const onFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files ?? []);
    setImages((prev) => [...prev, ...list]);
    setImagePreviews((prev) => [...prev, ...list.map((f) => URL.createObjectURL(f))]);
    e.target.value = "";
  };

  const removeNewImage = (i: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
    setImagePreviews((prev) => prev.filter((_, idx) => idx !== i));
  };

  const setPrimary = useMutation({
    mutationFn: ({ imageId }: { imageId: string }) =>
      api.patch(`/products/images/${imageId}/primary`, { productId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["product", productId] });
      toast.success("Primary image updated");
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  const deleteImage = useMutation({
    mutationFn: (imageId: string) => api.delete(`/products/images/${imageId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["product", productId] });
      toast.success("Image removed");
    },
    onError: (e) => toast.error(apiErrorMessage(e)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) {
      setError("Name and category are required");
      return;
    }
    setError(null);
    onSubmit({
      category_id: categoryId,
      name: name.trim(),
      brand_name: brandName,
      short_description: shortDesc,
      description,
      uses: uses.filter(Boolean),
      benefits: benefits.filter(Boolean),
      applications: applications.filter(Boolean),
      suitable_projects: suitable.filter(Boolean),
      is_active: isActive,
      images,
    });
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={submit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Product Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Brand Name</Label>
              <Input value={brandName} onChange={(e) => setBrandName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex items-center gap-2 h-10">
                <Switch checked={isActive} onCheckedChange={setIsActive} />
                <span className="text-sm">{isActive ? "Active" : "Inactive"}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Short Description</Label>
            <Input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <ArrayField label="Uses" values={uses} onChange={setUses} />
            <ArrayField label="Benefits" values={benefits} onChange={setBenefits} />
            <ArrayField label="Applications" values={applications} onChange={setApplications} />
            <ArrayField label="Suitable Projects" values={suitable} onChange={setSuitable} />
          </div>

          <div className="space-y-2">
            <Label>Images</Label>
            {existingImages && existingImages.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-3">
                {existingImages.map((img) => (
                  <div key={img.id} className="relative group">
                    <img src={img.image_url} className="h-24 w-full object-cover rounded border" />
                    {img.is_primary && (
                      <span className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded">
                        Primary
                      </span>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 rounded transition">
                      {!img.is_primary && (
                        <Button
                          type="button"
                          size="icon"
                          variant="secondary"
                          className="h-7 w-7"
                          onClick={() => setPrimary.mutate({ imageId: img.id })}
                          title="Set primary"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        className="h-7 w-7"
                        onClick={() => deleteImage.mutate(img.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {imagePreviews.map((src, i) => (
                <div key={i} className="relative">
                  <img src={src} className="h-24 w-full object-cover rounded border" />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <label className="h-24 rounded border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-muted">
                <Upload className="h-5 w-5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground mt-1">Add</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={onFiles}
                />
              </label>
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function buildProductFormData(v: ProductFormValues) {
  const fd = new FormData();
  fd.append("category_id", v.category_id);
  fd.append("name", v.name);
  fd.append("brand_name", v.brand_name ?? "");
  fd.append("short_description", v.short_description ?? "");
  fd.append("description", v.description ?? "");
  fd.append("uses", JSON.stringify(v.uses));
  fd.append("benefits", JSON.stringify(v.benefits));
  fd.append("applications", JSON.stringify(v.applications));
  fd.append("suitable_projects", JSON.stringify(v.suitable_projects));
  fd.append("is_active", String(v.is_active));
  v.images.forEach((f) => fd.append("images", f));
  return fd;
}
