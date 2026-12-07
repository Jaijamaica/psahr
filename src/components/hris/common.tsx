import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Employee } from "@/lib/hris/types";
import { initials } from "@/lib/hris/utils";

const statusStyle: Record<string, string> = {
  Active: "bg-success-soft text-success",
  Inactive: "bg-warning-soft text-warning",
  Separated: "bg-muted text-muted-foreground",
  Retired: "bg-secondary text-secondary-foreground",
  Archived: "bg-destructive/10 text-destructive",
  Submitted: "bg-success-soft text-success",
  Pending: "bg-warning-soft text-warning",
  Expired: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        statusStyle[value] ?? "bg-accent text-accent-foreground",
        className,
      )}
    >
      {value}
    </span>
  );
}

export function EmployeeAvatar({ employee, className }: { employee: Pick<Employee, "photo" | "firstName" | "lastName">; className?: string }) {
  return (
    <Avatar className={cn("size-9", className)}>
      {employee.photo ? <AvatarImage src={employee.photo} alt="" className="object-cover" /> : null}
      <AvatarFallback className="bg-accent text-accent-foreground font-medium">{initials(employee)}</AvatarFallback>
    </Avatar>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-card", className)}>
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-semibold text-card-foreground">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function PageLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}

export function InfoGrid({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{k}</dt>
          <dd className="mt-1 break-words text-sm text-foreground">{v === "" || v == null ? "—" : v}</dd>
        </div>
      ))}
    </dl>
  );
}
