import { createFileRoute, Link } from "@tanstack/react-router";
import { EmployeeForm } from "@/components/hris/EmployeeForm";
import { PageLoading } from "@/components/hris/common";
import { useHris } from "@/lib/hris/store";

export const Route = createFileRoute("/employees/$id/edit")({
  head: () => ({
    meta: [
      { title: "Edit Employee — HRIS" },
      { name: "description", content: "Update an employee record." },
      { property: "og:title", content: "Edit Employee — HRIS" },
      { property: "og:description", content: "Update an employee record." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EditEmployee,
});

function EditEmployee() {
  const { id } = Route.useParams();
  const data = useHris();
  if (!data) return <PageLoading />;
  const emp = data.employees.find((e) => e.id === id);
  if (!emp) return <p className="text-muted-foreground">Employee not found. <Link to="/employees" className="text-primary">Back to directory</Link></p>;
  const { id: _id, archived: _a, createdAt: _c, updatedAt: _u, ...input } = emp;
  return <EmployeeForm key={emp.id} initial={input} employee={emp} />;
}
