import { z } from "zod";
import type { Employee, EmployeeInput } from "./types";
import { EMPLOYMENT_STATUSES, EMPLOYMENT_TYPES } from "./types";

export function fullName(e: Pick<EmployeeInput, "firstName" | "middleName" | "lastName" | "suffix">) {
  const mi = e.middleName.trim() ? ` ${e.middleName.trim()[0]}.` : "";
  const sfx = e.suffix.trim() ? ` ${e.suffix.trim()}` : "";
  return `${e.firstName}${mi} ${e.lastName}${sfx}`.trim();
}

export function initials(e: Pick<EmployeeInput, "firstName" | "lastName">) {
  return `${e.firstName[0] ?? ""}${e.lastName[0] ?? ""}`.toUpperCase();
}

export function yearsOfService(dateHired: string, now = new Date()) {
  if (!dateHired) return 0;
  const d = new Date(dateHired);
  let y = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) y--;
  return Math.max(0, y);
}

export function formatDate(s: string) {
  if (!s) return "—";
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
}

const opt = z.string().trim().max(200);
export const employeeSchema = z.object({
  employeeId: z.string().trim().min(1, "Employee ID is required").max(30).regex(/^[A-Za-z0-9-]+$/, "Use letters, numbers and dashes only"),
  firstName: z.string().trim().min(1, "First name is required").max(80),
  middleName: opt,
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  suffix: z.string().trim().max(10),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  sex: z.string().min(1, "Sex is required"),
  email: z.union([z.literal(""), z.string().trim().email("Invalid email address").max(255)]),
  contactNumber: z.union([z.literal(""), z.string().trim().regex(/^[0-9+\-\s()]{7,20}$/, "Invalid contact number")]),
  emergencyNumber: z.union([z.literal(""), z.string().trim().regex(/^[0-9+\-\s()]{7,20}$/, "Invalid contact number")]),
  address: z.string().trim().max(500),
  position: z.string().trim().min(1, "Position title is required").max(120),
  department: z.string().min(1, "Department is required"),
  employmentType: z.enum(EMPLOYMENT_TYPES, { message: "Employment type is required" }),
  employmentStatus: z.enum(EMPLOYMENT_STATUSES, { message: "Employment status is required" }),
  dateHired: z.string().min(1, "Date hired is required"),
  yearGraduated: z.union([z.literal(""), z.string().regex(/^\d{4}$/, "Enter a 4-digit year")]),
});

export type FieldErrors = Partial<Record<string, string>>;

/** Validates required fields, unique Employee ID and duplicate person records. */
export function validateEmployee(input: EmployeeInput, all: Employee[], selfId?: string): FieldErrors {
  const errors: FieldErrors = {};
  const r = employeeSchema.safeParse(input);
  if (!r.success) {
    for (const issue of r.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!errors[k]) errors[k] = issue.message;
    }
  }
  if (input.dateOfBirth && input.dateHired && input.dateHired < input.dateOfBirth) {
    errors["dateHired"] = "Date hired cannot be before date of birth";
  }
  const others = all.filter((e) => e.id !== selfId);
  const id = input.employeeId.trim().toLowerCase();
  if (id && others.some((e) => e.employeeId.trim().toLowerCase() === id)) {
    errors["employeeId"] = "This Employee ID is already in use";
  }
  const key = (e: EmployeeInput) =>
    `${e.firstName.trim().toLowerCase()}|${e.lastName.trim().toLowerCase()}|${e.dateOfBirth}`;
  if (input.firstName && input.lastName && input.dateOfBirth && others.some((e) => key(e) === key(input))) {
    errors["firstName"] = "An employee with the same name and date of birth already exists";
  }
  return errors;
}

export function dashboardStats(all: Employee[]) {
  const list = all.filter((e) => !e.archived);
  const count = (f: (e: Employee) => boolean) => list.filter(f).length;
  const group = (k: "department" | "employmentStatus" | "employmentType") => {
    const m = new Map<string, number>();
    for (const e of list) m.set(e[k], (m.get(e[k]) ?? 0) + 1);
    return [...m.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  };
  return {
    total: list.length,
    active: count((e) => e.employmentStatus === "Active"),
    inactive: count((e) => e.employmentStatus !== "Active"),
    permanent: count((e) => e.employmentType === "Permanent"),
    contractual: count((e) => e.employmentType === "Contractual" || e.employmentType === "COS"),
    byDepartment: group("department"),
    byStatus: group("employmentStatus"),
  };
}

export function upcomingBirthdays(all: Employee[], days = 60, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return all
    .filter((e) => !e.archived && e.dateOfBirth)
    .map((e) => {
      const [, m, d] = e.dateOfBirth.split("-").map(Number);
      let next = new Date(today.getFullYear(), (m ?? 1) - 1, d ?? 1);
      if (next < today) next = new Date(today.getFullYear() + 1, (m ?? 1) - 1, d ?? 1);
      const inDays = Math.round((next.getTime() - today.getTime()) / 86400000);
      return { employee: e, next, inDays };
    })
    .filter((x) => x.inDays <= days)
    .sort((a, b) => a.inDays - b.inDays);
}

const CSV_COLS: [string, (e: Employee) => string][] = [
  ["Employee ID", (e) => e.employeeId],
  ["Last Name", (e) => e.lastName],
  ["First Name", (e) => e.firstName],
  ["Middle Name", (e) => e.middleName],
  ["Suffix", (e) => e.suffix],
  ["Position", (e) => e.position],
  ["Salary Grade", (e) => e.salaryGrade],
  ["Department", (e) => e.department],
  ["Employment Type", (e) => e.employmentType],
  ["Employment Status", (e) => e.employmentStatus],
  ["Date Hired", (e) => e.dateHired],
  ["Office", (e) => e.office],
  ["Supervisor", (e) => e.supervisor],
  ["Date of Birth", (e) => e.dateOfBirth],
  ["Sex", (e) => e.sex],
  ["Civil Status", (e) => e.civilStatus],
  ["Email", (e) => e.email],
  ["Contact Number", (e) => e.contactNumber],
  ["Address", (e) => e.address],
  ["GSIS", (e) => e.gsis],
  ["PhilHealth", (e) => e.philhealth],
  ["Pag-IBIG", (e) => e.pagibig],
  ["TIN", (e) => e.tin],
  ["SSS", (e) => e.sss],
  ["Archived", (e) => (e.archived ? "Yes" : "No")],
];

export function toCSV(list: Employee[]) {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = [CSV_COLS.map(([h]) => h), ...list.map((e) => CSV_COLS.map(([, f]) => f(e)))];
  return "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
}

export function readFileAsDataURL(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}
