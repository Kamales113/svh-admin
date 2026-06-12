import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border",
        active
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-gray-100 text-gray-600 border-gray-200",
      )}
    >
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

const enquiryColors: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  contacted: "bg-amber-50 text-amber-700 border-amber-200",
  quotation_sent: "bg-purple-50 text-purple-700 border-purple-200",
  closed: "bg-gray-100 text-gray-600 border-gray-200",
};

export function EnquiryStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("border capitalize", enquiryColors[status] || "")}>
      {status.replace("_", " ")}
    </Badge>
  );
}
