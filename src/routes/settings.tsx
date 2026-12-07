import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { resetData, saveSettings, useHris } from "@/lib/hris/store";
import type { Settings } from "@/lib/hris/types";
import { PageLoading, Panel } from "@/components/hris/common";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — HRIS" },
      { name: "description", content: "Basic system settings." },
      { property: "og:title", content: "Settings — HRIS" },
      { property: "og:description", content: "Basic system settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const data = useHris();
  const [s, setS] = useState<Settings | null>(null);
  const [newDept, setNewDept] = useState("");
  useEffect(() => { if (data && !s) setS(data.settings); }, [data, s]);
  if (!data || !s) return <PageLoading />;

  const inUse = (d: string) => data.employees.some((e) => e.department === d && !e.archived);
  const addDept = () => {
    const d = newDept.trim();
    if (!d) return;
    if (s.departments.some((x) => x.toLowerCase() === d.toLowerCase())) return toast.error("That department already exists.");
    setS({ ...s, departments: [...s.departments, d] });
    setNewDept("");
  };
  const save = () => {
    if (!s.organization.trim() || !s.userName.trim()) return toast.error("Organization and user name are required.");
    saveSettings({ ...s, organization: s.organization.trim(), userName: s.userName.trim() });
    toast.success("Settings saved");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <Panel title="General">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="org">Organization Name</Label><Input id="org" value={s.organization} onChange={(e) => setS({ ...s, organization: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="user">Your Name</Label><Input id="user" value={s.userName} onChange={(e) => setS({ ...s, userName: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="role">Your Role</Label><Input id="role" value={s.userRole} onChange={(e) => setS({ ...s, userRole: e.target.value })} /></div>
          <div className="space-y-1.5">
            <Label htmlFor="size">Rows per page</Label>
            <Select value={String(s.pageSize)} onValueChange={(v) => setS({ ...s, pageSize: Number(v) })}>
              <SelectTrigger id="size" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{[5, 10, 20, 50].map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      </Panel>

      <Panel title="Departments / Sections">
        <ul className="mb-4 flex flex-wrap gap-2">
          {s.departments.map((d) => (
            <li key={d} className="inline-flex items-center gap-1 rounded-full bg-accent py-1 pl-3 pr-1 text-sm text-accent-foreground">
              {d}
              <button
                aria-label={`Remove ${d}`}
                disabled={inUse(d)}
                title={inUse(d) ? "Assigned to employees" : "Remove"}
                className="rounded-full p-1 hover:bg-background disabled:opacity-30"
                onClick={() => setS({ ...s, departments: s.departments.filter((x) => x !== d) })}
              ><X className="size-3.5" /></button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Input placeholder="New department" value={newDept} onChange={(e) => setNewDept(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addDept(); } }} aria-label="New department" />
          <Button variant="outline" onClick={addDept}><Plus />Add</Button>
        </div>
      </Panel>

      <div className="flex flex-wrap justify-between gap-2">
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="ghost" className="text-destructive">Reset to sample data</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset all data?</AlertDialogTitle>
              <AlertDialogDescription>This replaces every employee record and setting with the original sample data. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { resetData(); setS(null); toast.success("Data reset"); }}>Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button onClick={save}>Save Settings</Button>
      </div>
    </div>
  );
}
