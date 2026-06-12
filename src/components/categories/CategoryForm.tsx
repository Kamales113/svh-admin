import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Upload, X } from "lucide-react";

export interface CategoryFormValues {
  name: string;
  description: string;
  display_order: number;
  is_active: boolean;
  image?: File | null;
}

export interface ExistingCategory {
  id?: string;
  name: string;
  display_order: number;
}

export function CategoryForm({
  initial,
  initialImageUrl,
  submitting,
  onSubmit,
  onCancel,
  existingCategories = [],
}: {
  initial?: Partial<CategoryFormValues>;
  initialImageUrl?: string | null;
  submitting?: boolean;
  existingCategories?: ExistingCategory[];
  onSubmit: (values: CategoryFormValues) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [displayOrder, setDisplayOrder] = useState(initial?.display_order ?? 0);
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(initialImageUrl ?? null);
  const [error, setError] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImage(f);
    setPreview(URL.createObjectURL(f));
  };
  const validateDisplayOrder = (value: number) => {
    console.log("existingCategories =", existingCategories);
    console.log("length =", existingCategories.length);

    const currentOrder = initial?.display_order;

    const duplicate = existingCategories.find((item) => {
      // Ignore current category while editing
      if (currentOrder !== undefined && item.display_order === currentOrder) {
        return false;
      }

      return item.display_order === value;
    });

    console.log("Duplicate:", duplicate);

    if (!duplicate) {
      setOrderError(null);
      return true;
    }

    const usedOrders = existingCategories.map((c) => c.display_order);

    let nextAvailable = value;

    while (usedOrders.includes(nextAvailable)) {
      nextAvailable++;
    }

    setOrderError(
      `Display order ${value} is already assigned to "${duplicate.name}". Please use ${nextAvailable} instead.`,
    );

    return false;
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setError(null);
    if (!validateDisplayOrder(Number(displayOrder))) {
      return;
    }
    onSubmit({
      name: name.trim(),
      description,
      display_order: Number(displayOrder) || 0,
      is_active: isActive,
      image,
    });
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={submit} className="space-y-5 max-w-2xl">
          <div className="space-y-2">
            <Label>Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Image</Label>
            <div className="flex items-start gap-4">
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="" className="h-24 w-24 rounded-md object-cover border" />
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null);
                      setPreview(null);
                    }}
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <label className="h-24 w-24 rounded-md border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-muted">
                  <Upload className="h-5 w-5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Upload</span>
                  <input type="file" accept="image/*" className="hidden" onChange={onFile} />
                </label>
              )}
              {preview && (
                <label className="text-sm text-primary cursor-pointer">
                  Change image
                  <input type="file" accept="image/*" className="hidden" onChange={onFile} />
                </label>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Display Order</Label>
              <Input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setDisplayOrder(value);
                  validateDisplayOrder(value);
                }}
              />
              {orderError && <p className="text-xs text-destructive mt-1">{orderError}</p>}
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <div className="flex items-center gap-2 h-10">
                <Switch checked={isActive} onCheckedChange={setIsActive} />
                <span className="text-sm">{isActive ? "Active" : "Inactive"}</span>
              </div>
            </div>
          </div>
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

// eslint-disable-next-line react-refresh/only-export-components
export function buildCategoryFormData(v: CategoryFormValues) {
  const fd = new FormData();
  fd.append("name", v.name);
  fd.append("description", v.description ?? "");
  fd.append("display_order", String(v.display_order ?? 0));
  fd.append("is_active", String(v.is_active));
  if (v.image) fd.append("image", v.image);
  return fd;
}
