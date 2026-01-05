import { cn } from "@/lib/utils";

type Status = "Green" | "Yellow" | "Red";

interface StatusBadgeProps {
  status: Status;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function StatusBadge({ status, className, size = "md" }: StatusBadgeProps) {
  const styles = {
    Green: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800",
    Yellow: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
    Red: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800",
  };

  const dots = {
    Green: "bg-emerald-500",
    Yellow: "bg-amber-500",
    Red: "bg-rose-500",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-0.5 text-sm",
    lg: "px-3 py-1 text-base",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-medium",
        styles[status],
        sizes[size],
        className
      )}
    >
      <span className={cn("mr-1.5 h-2 w-2 rounded-full", dots[status])} />
      {status}
    </span>
  );
}
