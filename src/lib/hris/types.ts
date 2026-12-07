export const EMPLOYMENT_TYPES = ["Permanent", "Casual", "Contractual", "COS", "JO"] as const;
export const EMPLOYMENT_STATUSES = ["Active", "Inactive", "Separated", "Retired"] as const;
export const SEXES = ["Male", "Female"] as const;
export const CIVIL_STATUSES = ["Single", "Married", "Widowed", "Separated"] as const;
export const DOC_STATUSES = ["Submitted", "Pending", "Expired"] as const;
export const ATTAINMENTS = [
  "High School",
  "Vocational",
  "College Undergraduate",
  "Bachelor's Degree",
  "Master's Degree",
  "Doctorate",
] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number];
export type DocStatus = (typeof DOC_STATUSES)[number];

export interface WorkExperience {
  employer: string;
  position: string;
  dates: string;
}

export interface EmployeeDocument {
  id: string;
  name: string;
  fileName: string;
  fileData: string;
  fileStoragePath?: string;
  fileType?: string;
  dateSubmitted: string;
  status: DocStatus;
}

export interface EmployeeInput {
  employeeId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  suffix: string;
  photo: string;
  dateOfBirth: string;
  sex: string;
  civilStatus: string;
  email: string;
  contactNumber: string;
  address: string;
  emergencyName: string;
  emergencyNumber: string;
  position: string;
  salaryGrade: string;
  department: string;
  employmentType: string;
  employmentStatus: string;
  dateHired: string;
  office: string;
  supervisor: string;
  gsis: string;
  philhealth: string;
  pagibig: string;
  tin: string;
  sss: string;
  attainment: string;
  course: string;
  school: string;
  yearGraduated: string;
  work: WorkExperience[];
  documents: EmployeeDocument[];
}

export interface Employee extends EmployeeInput {
  id: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  organization: string;
  userName: string;
  userRole: string;
  pageSize: number;
  departments: string[];
}

export const emptyEmployee = (): EmployeeInput => ({
  employeeId: "",
  firstName: "",
  middleName: "",
  lastName: "",
  suffix: "",
  photo: "",
  dateOfBirth: "",
  sex: "",
  civilStatus: "",
  email: "",
  contactNumber: "",
  address: "",
  emergencyName: "",
  emergencyNumber: "",
  position: "",
  salaryGrade: "",
  department: "",
  employmentType: "",
  employmentStatus: "Active",
  dateHired: "",
  office: "",
  supervisor: "",
  gsis: "",
  philhealth: "",
  pagibig: "",
  tin: "",
  sss: "",
  attainment: "",
  course: "",
  school: "",
  yearGraduated: "",
  work: [],
  documents: [],
});
