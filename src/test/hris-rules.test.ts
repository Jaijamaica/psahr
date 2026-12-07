import { describe, expect, it } from "vitest";
import { seedEmployees } from "@/lib/hris/seed";
import { emptyEmployee, type Employee } from "@/lib/hris/types";
import { dashboardStats, validateEmployee } from "@/lib/hris/utils";

const valid = {
  ...emptyEmployee(),
  employeeId: "NEW-001", firstName: "Ana", lastName: "Cruz", dateOfBirth: "1990-01-01", sex: "Female",
  position: "Clerk", department: "Finance Division", employmentType: "Permanent", employmentStatus: "Active", dateHired: "2020-01-01",
};

describe("HRIS rules", () => {
  it("accepts a complete record", () => {
    expect(validateEmployee(valid, seedEmployees)).toEqual({});
  });
  it("requires required fields", () => {
    const errs = validateEmployee(emptyEmployee(), []);
    expect(errs["employeeId"]).toBeTruthy();
    expect(errs["lastName"]).toBeTruthy();
    expect(errs["dateHired"]).toBeTruthy();
  });
  it("rejects a duplicate Employee ID regardless of case", () => {
    const errs = validateEmployee({ ...valid, employeeId: "rsso10-0001" }, seedEmployees);
    expect(errs["employeeId"]).toMatch(/already in use/);
  });
  it("allows keeping your own Employee ID when editing", () => {
    const self = seedEmployees[0]!;
    expect(validateEmployee(self, seedEmployees, self.id)["employeeId"]).toBeUndefined();
  });
  it("rejects a duplicate person (same name and birth date)", () => {
    const s = seedEmployees[0]!;
    const errs = validateEmployee({ ...valid, firstName: s.firstName, lastName: s.lastName, dateOfBirth: s.dateOfBirth }, seedEmployees);
    expect(errs["firstName"]).toMatch(/already exists/);
  });
  it("excludes archived employees from all counts, including active", () => {
    const base = seedEmployees.slice(0, 3).map((e) => ({ ...e, employmentStatus: "Active", employmentType: "Permanent" })) as Employee[];
    const list = base.map((e, i) => (i === 0 ? { ...e, archived: true } : e));
    const s = dashboardStats(list);
    expect(s.total).toBe(2);
    expect(s.active).toBe(2);
    expect(s.permanent).toBe(2);
  });
});
