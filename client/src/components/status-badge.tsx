import { cn } from "@/lib/utils";

type Status = "Pending" | "Accepted" | "Approved" | "In Progress" | "Completed" | "Cancelled";

export function StatusBadge({ status, className }: { status: Status | string; className?: string }) {
  const styles: Record<string, string> = {
    Pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    Accepted: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    Approved: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
    "In Progress": "bg-orange-500/10 text-orange-600 border-orange-500/20 animate-pulse",
    Completed: "bg-green-500/10 text-green-600 border-green-500/20",
    Cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
  };

  const defaultStyle = "bg-gray-500/10 text-gray-600 border-gray-500/20";

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider",
      styles[status] || defaultStyle,
      className
    )}>
      {status}
    </span>
  );
}
