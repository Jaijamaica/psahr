import type { Employee, Settings } from "./types";
import { emptyEmployee } from "./types";

export const DEFAULT_DEPARTMENTS = [
  "Office of the Regional Director",
  "Administrative Division",
  "Finance Division",
  "Statistical Operations",
  "Civil Registration (CRASD)",
  "Information Technology",
];

export const defaultSettings: Settings = {
  organization: "Regional Statistical Services Office X",
  userName: "Maria Santos",
  userRole: "HR Officer",
  pageSize: 10,
  departments: DEFAULT_DEPARTMENTS,
};

type Row = [string, string, string, string, string, string, string, string, string, string, string, string, string];
// id, first, middle, last, sex, dob, position, sg, dept, type, status, hired, updated
const rows: Row[] = [
  ["RSSO10-0001", "Ramon", "Dela Cruz", "Villanueva", "Male", "1972-03-14", "Regional Director", "SG-26", "Office of the Regional Director", "Permanent", "Active", "1998-06-01", "2026-11-20"],
  ["RSSO10-0002", "Angelica", "Reyes", "Bautista", "Female", "1985-12-19", "Administrative Officer V", "SG-18", "Administrative Division", "Permanent", "Active", "2010-02-15", "2026-12-03"],
  ["RSSO10-0003", "Jerome", "Lim", "Castillo", "Male", "1990-12-28", "Statistical Specialist II", "SG-15", "Statistical Operations", "Permanent", "Active", "2014-07-01", "2026-10-11"],
  ["RSSO10-0004", "Kristine", "Mae", "Navarro", "Female", "1994-01-05", "Registration Officer II", "SG-13", "Civil Registration (CRASD)", "Permanent", "Active", "2018-03-12", "2026-11-28"],
  ["RSSO10-0005", "Paolo", "Garcia", "Mendoza", "Male", "1996-08-22", "Information Systems Analyst I", "SG-12", "Information Technology", "Contractual", "Active", "2021-09-06", "2026-09-30"],
  ["RSSO10-0006", "Liza", "Torres", "Aquino", "Female", "1988-02-10", "Accountant III", "SG-19", "Finance Division", "Permanent", "Active", "2012-11-05", "2026-08-14"],
  ["RSSO10-0007", "Mark Anthony", "", "Ramos", "Male", "1999-12-15", "Statistical Analyst", "SG-11", "Statistical Operations", "COS", "Active", "2023-01-16", "2026-12-01"],
  ["RSSO10-0008", "Joanna", "Cruz", "Salazar", "Female", "1993-06-30", "Administrative Assistant III", "SG-9", "Administrative Division", "Casual", "Active", "2019-05-20", "2026-07-22"],
  ["RSSO10-0009", "Rogelio", "Pascual", "Fernandez", "Male", "1961-12-24", "Supervising Administrative Officer", "SG-22", "Administrative Division", "Permanent", "Retired", "1985-04-01", "2026-06-30"],
  ["RSSO10-0010", "Camille", "Ong", "De Leon", "Female", "1997-01-18", "Registration Officer I", "SG-11", "Civil Registration (CRASD)", "Contractual", "Active", "2022-04-04", "2026-11-15"],
  ["RSSO10-0011", "Vincent", "Yap", "Gonzales", "Male", "1991-10-02", "Senior Statistical Specialist", "SG-19", "Statistical Operations", "Permanent", "Active", "2013-08-19", "2026-05-10"],
  ["RSSO10-0012", "Rhea", "Santos", "Manalo", "Female", "2000-12-11", "Data Encoder", "SG-4", "Civil Registration (CRASD)", "JO", "Active", "2024-02-01", "2026-12-05"],
  ["RSSO10-0013", "Dennis", "Abad", "Soriano", "Male", "1987-04-27", "Budget Officer II", "SG-15", "Finance Division", "Permanent", "Inactive", "2011-01-10", "2026-04-18"],
  ["RSSO10-0014", "Hazel", "Lopez", "Rivera", "Female", "1995-12-31", "Computer Programmer II", "SG-15", "Information Technology", "Permanent", "Active", "2017-10-02", "2026-10-25"],
  ["RSSO10-0015", "Arnel", "Diaz", "Morales", "Male", "1983-09-09", "Statistician III", "SG-18", "Statistical Operations", "COS", "Active", "2020-06-15", "2026-09-02"],
  ["RSSO10-0016", "Patricia", "Gomez", "Ilagan", "Female", "1992-01-20", "Cashier II", "SG-11", "Finance Division", "Permanent", "Separated", "2015-03-02", "2026-03-31"],
  ["RSSO10-0017", "Jose", "Rizal", "Tan", "Male", "1998-07-07", "Statistical Aide", "SG-6", "Statistical Operations", "JO", "Active", "2025-01-06", "2026-11-30"],
  ["RSSO10-0018", "Ma. Theresa", "Uy", "Cabrera", "Female", "1980-12-09", "Chief Statistical Specialist", "SG-22", "Office of the Regional Director", "Permanent", "Active", "2005-09-12", "2026-12-04"],
];

const cities = ["Cagayan de Oro City", "Iligan City", "Malaybalay City", "Valencia City", "Gingoog City"];

export const seedEmployees: Employee[] = rows.map((r, i) => {
  const [employeeId, firstName, middleName, lastName, sex, dob, position, sg, dept, type, status, hired, updated] = r;
  const created = i >= rows.length - 4 ? `2026-1${i % 2 === 0 ? 1 : 2}-0${(i % 5) + 1}T09:00:00.000Z` : `${hired}T08:00:00.000Z`;
  const n = String(1000 + i * 37);
  return {
    ...emptyEmployee(),
    id: `seed-${i + 1}`,
    employeeId,
    firstName,
    middleName,
    lastName,
    sex,
    dateOfBirth: dob,
    civilStatus: i % 3 === 0 ? "Married" : "Single",
    email: `${firstName.split(" ")[0]!.toLowerCase().replace(/\./g, "")}.${lastName.toLowerCase().replace(/\s/g, "")}@example.ph`,
    contactNumber: `0917 ${n.slice(0, 3)} ${n}`,
    address: `${12 + i} Rizal Street, Brgy. ${i + 3}, ${cities[i % cities.length]}`,
    emergencyName: `${i % 2 ? "Rosa" : "Pedro"} ${lastName}`,
    emergencyNumber: `0918 ${n.slice(1, 4)} ${n}`,
    position,
    salaryGrade: sg,
    department: dept,
    employmentType: type,
    employmentStatus: status,
    dateHired: hired,
    office: "Regional Office, Cagayan de Oro City",
    supervisor: i === 0 ? "" : "Ramon D. Villanueva",
    gsis: type === "Permanent" || type === "Casual" ? `02-${n}-${i}88${i}` : "",
    philhealth: `12-0${n}${i}-7`,
    pagibig: `1210-${n}-${2000 + i}`,
    tin: `${300 + i}-${n.slice(0, 3)}-${n.slice(1)}-000`,
    sss: type === "COS" || type === "JO" ? `34-${n}${i}-5` : "",
    attainment: i % 4 === 0 ? "Master's Degree" : "Bachelor's Degree",
    course: dept.includes("Statistical") ? "BS Statistics" : dept.includes("Finance") ? "BS Accountancy" : dept.includes("Information") ? "BS Computer Science" : "BS Public Administration",
    school: i % 2 ? "Xavier University – Ateneo de Cagayan" : "Mindanao State University – IIT",
    yearGraduated: String(Number(dob.slice(0, 4)) + 21),
    work: i % 3 === 0 ? [] : [{ employer: "Department of Education – Region X", position: "Administrative Aide", dates: "2010 – 2013" }],
    documents: [
      { id: `doc-${i}-1`, name: "Personal Data Sheet", fileName: "", fileData: "", dateSubmitted: hired, status: "Submitted" },
      { id: `doc-${i}-2`, name: "NBI Clearance", fileName: "", fileData: "", dateSubmitted: i % 4 ? hired : "", status: i % 4 ? (i % 5 === 0 ? "Expired" : "Submitted") : "Pending" },
    ],
    archived: false,
    createdAt: created,
    updatedAt: `${updated}T10:00:00.000Z`,
  };
});
