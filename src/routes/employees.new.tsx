import { createFileRoute } from "@tanstack/react-router";
import { EmployeeForm } from "@/components/hris/EmployeeForm";
import { emptyEmployee } from "@/lib/hris/types";

export const Route = createFileRoute("/employees/new")({
  head: () => ({
    meta: [
      { title: "Add Employee — HRIS" },
      { name: "description", content: "Create a new employee record." },
      { property: "og:title", content: "Add Employee — HRIS" },
      { property: "og:description", content: "Create a new employee record." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <EmployeeForm initial={emptyEmployee()} />,
});
