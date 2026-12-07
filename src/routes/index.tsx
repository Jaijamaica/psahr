import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Briefcase, FileSignature, UserCheck, UserX, Users } from "lucide-react";
import { useHris } from "@/lib/hris/store";
import { dashboardStats, formatDate, fullName, upcomingBirthdays } from "@/lib/hris/utils";
import { EmployeeAvatar, PageLoading, Panel, StatusBadge } from "@/components/hris/common";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — HRIS" },
      { name: "description", content: "Workforce summary: headcount, status, departments and birthdays." },
      { property: "og:title", content: "Dashboard — HRIS" },
      { property: "og:description", content: "Workforce summary: headcount, status, departments and birthdays." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"];

function Dashboard() {
  const data = useHris();
  if (!data) return <PageLoading />;
  const all = data.employees;
  const s = dashboardStats(all);
  const live = all.filter((e) => !e.archived);
  const recentAdded = [...live].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const recentUpdated = [...live].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  const birthdays = upcomingBirthdays(all, 60).slice(0, 6);

  const cards = [
    { label: "Total Employees", value: s.total, icon: Users },
    { label: "Active", value: s.active, icon: UserCheck },
    { label: "Inactive", value: s.inactive, icon: UserX, hint: "Inactive, separated, retired" },
    { label: "Permanent", value: s.permanent, icon: Briefcase },
    { label: "Contractual / COS", value: s.contractual, icon: FileSignature },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border bg-card p-4 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <span className="rounded-lg bg-accent p-2 text-accent-foreground"><c.icon className="size-4" /></span>
            </div>
            <p className="mt-2 text-3xl font-semibold">{c.value}</p>
            {c.hint ? <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p> : null}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel title="Employees by Department" className="lg:col-span-3">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.byDepartment} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid horizontal={false} stroke="var(--border)" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                <Tooltip cursor={{ fill: "var(--accent)" }} />
                <Bar dataKey="value" name="Employees" fill="var(--chart-1)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Employees by Status" className="lg:col-span-2">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={s.byStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {s.byStatus.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-2 text-sm">
            {s.byStatus.map((d, i) => (
              <li key={d.name} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-muted-foreground">{d.name}</span>
                <span className="ml-auto font-medium">{d.value}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Recently Added" action={<Link to="/employees" className="text-sm text-primary hover:underline">View all</Link>}>
          <PersonList items={recentAdded.map((e) => ({ e, meta: `Added ${formatDate(e.createdAt)}` }))} />
        </Panel>
        <Panel title="Upcoming Birthdays">
          {birthdays.length === 0 ? <p className="text-sm text-muted-foreground">No birthdays in the next 60 days.</p> : (
            <PersonList items={birthdays.map((b) => ({ e: b.employee, meta: b.next.toLocaleDateString("en-PH", { month: "long", day: "numeric" }), badge: b.inDays === 0 ? "Today" : `in ${b.inDays}d` }))} />
          )}
        </Panel>
        <Panel title="Recently Updated Records">
          <PersonList items={recentUpdated.map((e) => ({ e, meta: `Updated ${formatDate(e.updatedAt)}`, badge: e.employmentStatus }))} />
        </Panel>
      </div>
    </div>
  );
}

function PersonList({ items }: { items: { e: import("@/lib/hris/types").Employee; meta: string; badge?: string }[] }) {
  return (
    <ul className="space-y-3">
      {items.map(({ e, meta, badge }) => (
        <li key={e.id}>
          <Link to="/employees/$id" params={{ id: e.id }} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg p-1 hover:bg-accent/60">
            <EmployeeAvatar employee={e} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{fullName(e)}</p>
              <p className="truncate text-xs text-muted-foreground">{e.position} · {meta}</p>
            </div>
            {badge ? <StatusBadge value={badge} /> : <span />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
