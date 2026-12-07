import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Download, Eye, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useHris } from "@/lib/hris/store";
import { EMPLOYMENT_STATUSES, EMPLOYMENT_TYPES, type Employee } from "@/lib/hris/types";
import { fullName, toCSV } from "@/lib/hris/utils";
import { EmployeeAvatar, PageLoading, StatusBadge } from "@/components/hris/common";
import { ArchiveButton } from "@/components/hris/ArchiveButton";

export const Route = createFileRoute("/employees/")({
  head: () => ({
    meta: [
      { title: "Employees — HRIS" },
      { name: "description", content: "Search, filter and manage employee records." },
      { property: "og:title", content: "Employees — HRIS" },
      { property: "og:description", content: "Search, filter and manage employee records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Directory,
});

type SortKey = "employeeId" | "name" | "position" | "department" | "employmentStatus" | "employmentType";
const ALL = "all";

function Directory() {
  const data = useHris();
  const [q, setQ] = useState("");
  const [dept, setDept] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [type, setType] = useState(ALL);
  const [showArchived, setShowArchived] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "name", dir: 1 });
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!data) return [];
    const term = q.trim().toLowerCase();
    const val = (e: Employee) => (sort.key === "name" ? `${e.lastName} ${e.firstName}` : e[sort.key]).toLowerCase();
    return data.employees
      .filter((e) => e.archived === showArchived)
      .filter((e) => !term || [fullName(e), `${e.firstName} ${e.lastName}`, e.employeeId, e.position].some((v) => v.toLowerCase().includes(term)))
      .filter((e) => dept === ALL || e.department === dept)
      .filter((e) => status === ALL || e.employmentStatus === status)
      .filter((e) => type === ALL || e.employmentType === type)
      .sort((a, b) => val(a).localeCompare(val(b)) * sort.dir);
  }, [data, q, dept, status, type, showArchived, sort]);

  if (!data) return <PageLoading />;
  const pageSize = data.settings.pageSize;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize);
  const reset = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setPage(1); };

  const exportCsv = () => {
    const blob = new Blob([toCSV(filtered)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `employees-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const SortHead = ({ k, label }: { k: SortKey; label: string }) => (
    <th className="px-4 py-3 text-left font-medium">
      <button className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? (s.dir === 1 ? -1 : 1) : 1 }))}>
        {label}
        {sort.key === k ? (sort.dir === 1 ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />) : <ArrowUpDown className="size-3.5 opacity-40" />}
      </button>
    </th>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{filtered.length} {showArchived ? "archived" : ""} record{filtered.length === 1 ? "" : "s"}</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCsv}><Download />Export CSV / Excel</Button>
          <Button asChild><Link to="/employees/new"><Plus />Add Employee</Link></Button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border bg-card p-4 shadow-card md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto] xl:items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name, ID or position" value={q} onChange={(e) => reset(setQ)(e.target.value)} aria-label="Search employees" />
        </div>
        <FilterSelect label="Department" value={dept} onChange={reset(setDept)} options={data.settings.departments} />
        <FilterSelect label="Status" value={status} onChange={reset(setStatus)} options={[...EMPLOYMENT_STATUSES]} />
        <FilterSelect label="Type" value={type} onChange={reset(setType)} options={[...EMPLOYMENT_TYPES]} />
        <div className="flex items-center gap-2">
          <Switch id="archived" checked={showArchived} onCheckedChange={reset(setShowArchived)} />
          <Label htmlFor="archived" className="whitespace-nowrap">Archived</Label>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-muted/60 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Photo</th>
                <SortHead k="employeeId" label="Employee ID" />
                <SortHead k="name" label="Full Name" />
                <SortHead k="position" label="Position" />
                <SortHead k="department" label="Department" />
                <SortHead k="employmentStatus" label="Status" />
                <SortHead k="employmentType" label="Type" />
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t hover:bg-accent/40">
                  <td className="px-4 py-2.5"><EmployeeAvatar employee={e} /></td>
                  <td className="px-4 py-2.5 font-mono text-xs">{e.employeeId}</td>
                  <td className="px-4 py-2.5 font-medium">
                    <Link to="/employees/$id" params={{ id: e.id }} className="hover:text-primary">{fullName(e)}</Link>
                  </td>
                  <td className="px-4 py-2.5">{e.position}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{e.department}</td>
                  <td className="px-4 py-2.5"><StatusBadge value={e.archived ? "Archived" : e.employmentStatus} /></td>
                  <td className="px-4 py-2.5">{e.employmentType}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild aria-label={`View ${fullName(e)}`}><Link to="/employees/$id" params={{ id: e.id }}><Eye /></Link></Button>
                      <Button variant="ghost" size="icon" asChild aria-label={`Edit ${fullName(e)}`}><Link to="/employees/$id/edit" params={{ id: e.id }}><Pencil /></Link></Button>
                      <ArchiveButton employee={e} />
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">No employees match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-2 border-t px-4 py-3 text-sm">
          <span className="text-muted-foreground">Page {current} of {pages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {label === "Status" ? "statuses" : label === "Type" ? "types" : "departments"}</SelectItem>
        {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
