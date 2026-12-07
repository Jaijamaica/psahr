import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Camera, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createEmployee, updateEmployee, useHris } from "@/lib/hris/store";
import {
  ATTAINMENTS, CIVIL_STATUSES, DOC_STATUSES, EMPLOYMENT_STATUSES, EMPLOYMENT_TYPES, SEXES,
  type DocStatus, type Employee, type EmployeeInput,
} from "@/lib/hris/types";
import { readFileAsDataURL, validateEmployee, type FieldErrors } from "@/lib/hris/utils";
import { isSupabaseConfigured, supabase, SUPABASE_STORAGE_BUCKET } from "@/lib/supabase";
import { EmployeeAvatar, Panel } from "./common";

const MAX_PHOTO = 1024 * 1024;
const MAX_DOC = 10 * 1024 * 1024;

type TextKey = { [K in keyof EmployeeInput]: EmployeeInput[K] extends string ? K : never }[keyof EmployeeInput];

export function EmployeeForm({ initial, employee }: { initial: EmployeeInput; employee?: Employee }) {
  const data = useHris();
  const navigate = useNavigate();
  const [v, setV] = useState<EmployeeInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = (k: TextKey, value: string) => setV((p) => ({ ...p, [k]: value }));

  const field = (k: TextKey, label: string, opts: { required?: boolean; type?: string; placeholder?: string } = {}) => (
    <Field id={k} label={label} required={opts.required} error={errors[k]}>
      <Input id={k} type={opts.type ?? "text"} value={v[k]} placeholder={opts.placeholder} aria-invalid={!!errors[k]} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );
  const select = (k: TextKey, label: string, options: readonly string[], required?: boolean) => (
    <Field id={k} label={label} required={required} error={errors[k]}>
      <Select value={v[k]} onValueChange={(val) => set(k, val)}>
        <SelectTrigger id={k} className="w-full" aria-invalid={!!errors[k]}><SelectValue placeholder="Select…" /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </Field>
  );

  const onPhoto = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file.");
    if (file.size > MAX_PHOTO) return toast.error("Photo must be 1 MB or smaller.");
    set("photo", await readFileAsDataURL(file));
  };

  const updateDoc = (i: number, patch: Partial<EmployeeInput["documents"][number]>) =>
    setV((p) => ({ ...p, documents: p.documents.map((d, j) => (j === i ? { ...d, ...patch } : d)) }));
  const onDocFile = async (i: number, file?: File) => {
    if (!file) return;
    if (file.size > MAX_DOC) return toast.error("Documents must be 10 MB or smaller.");
    if (!isSupabaseConfigured || !supabase) {
      return toast.error("Configure Supabase before uploading documents.");
    }

    const document = v.documents[i];
    if (!document) return;

    const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "file";
    const path = `${employee?.id ?? "draft"}/${document.id}/document.${extension}`;
    let uploadedPath: string;
    try {
      const { data, error } = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .upload(path, file, {
          contentType: file.type || undefined,
          upsert: true,
        });

      if (error) {
        toast.error(`Could not upload file: ${error.message}`);
        return;
      }
      uploadedPath = data.path;
    } catch (error) {
      console.error("Could not upload employee document", error);
      toast.error("Could not upload the file. Check your connection and storage access.");
      return;
    }

    setV((previous) => ({
      ...previous,
      documents: previous.documents.map((current) =>
        current.id === document.id
          ? {
              ...current,
              fileName: file.name,
              fileData: "",
              fileStoragePath: uploadedPath,
              fileType: file.type,
            }
          : current,
      ),
    }));

    if (document.fileStoragePath && document.fileStoragePath !== uploadedPath) {
      try {
        const { error: removeError } = await supabase.storage
          .from(SUPABASE_STORAGE_BUCKET)
          .remove([document.fileStoragePath]);
        if (removeError) {
          toast.error(`New file uploaded, but the previous file could not be removed: ${removeError.message}`);
        }
      } catch (error) {
        console.error("Could not remove replaced employee document", error);
        toast.error("New file uploaded, but the previous file could not be removed.");
      }
    }
    toast.success("Document uploaded");
  };
  const updateWork = (i: number, k: "employer" | "position" | "dates", val: string) =>
    setV((p) => ({ ...p, work: p.work.map((w, j) => (j === i ? { ...w, [k]: val } : w)) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const clean: EmployeeInput = {
      ...v,
      employeeId: v.employeeId.trim(),
      firstName: v.firstName.trim(),
      lastName: v.lastName.trim(),
      work: v.work.filter((w) => w.employer.trim() || w.position.trim()),
      documents: v.documents.filter((d) => d.name.trim()),
    };
    const errs = validateEmployee(clean, data.employees, employee?.id);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error("Please fix the highlighted fields.");
      document.getElementById(Object.keys(errs)[0] ?? "")?.focus();
      return;
    }
    try {
      if (employee) {
        updateEmployee(employee.id, clean);
        toast.success("Employee record updated");
        void navigate({ to: "/employees/$id", params: { id: employee.id } });
      } else {
        const created = createEmployee(clean);
        toast.success("Employee added");
        void navigate({ to: "/employees/$id", params: { id: created.id } });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the record.");
    }
  };

  const departments = data?.settings.departments ?? [];
  const deptOptions = v.department && !departments.includes(v.department) ? [...departments, v.department] : departments;

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Panel title="A. Personal Information">
        <div className="mb-5 flex items-center gap-4">
          <EmployeeAvatar employee={v} className="size-20 text-xl" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" asChild>
              <label className="cursor-pointer">
                <Camera />{v.photo ? "Change photo" : "Upload photo"}
                <input type="file" accept="image/*" className="sr-only" aria-label="Profile photo" onChange={(e) => void onPhoto(e.target.files?.[0])} />
              </label>
            </Button>
            {v.photo ? <Button type="button" variant="ghost" onClick={() => set("photo", "")}>Remove</Button> : null}
          </div>
        </div>
        <Grid>
          {field("employeeId", "Employee ID", { required: true, placeholder: "e.g. RSSO10-0019" })}
          {field("firstName", "First Name", { required: true })}
          {field("middleName", "Middle Name")}
          {field("lastName", "Last Name", { required: true })}
          {field("suffix", "Suffix", { placeholder: "Jr., III" })}
          {field("dateOfBirth", "Date of Birth", { required: true, type: "date" })}
          {select("sex", "Sex", SEXES, true)}
          {select("civilStatus", "Civil Status", CIVIL_STATUSES)}
          {field("email", "Personal Email", { type: "email" })}
          {field("contactNumber", "Contact Number", { type: "tel" })}
          {field("emergencyName", "Emergency Contact Person")}
          {field("emergencyNumber", "Emergency Contact Number", { type: "tel" })}
          <div className="sm:col-span-2 lg:col-span-3">
            <Field id="address" label="Complete Address" error={errors["address"]}>
              <Textarea id="address" rows={2} value={v.address} onChange={(e) => set("address", e.target.value)} />
            </Field>
          </div>
        </Grid>
      </Panel>

      <Panel title="B. Employment Information">
        <Grid>
          {field("position", "Position Title", { required: true })}
          {field("salaryGrade", "Salary Grade", { placeholder: "e.g. SG-15" })}
          {select("department", "Department / Section", deptOptions, true)}
          {select("employmentType", "Employment Type", EMPLOYMENT_TYPES, true)}
          {select("employmentStatus", "Employment Status", EMPLOYMENT_STATUSES, true)}
          {field("dateHired", "Date Hired", { required: true, type: "date" })}
          {field("office", "Office Assignment")}
          {field("supervisor", "Immediate Supervisor")}
        </Grid>
      </Panel>

      <Panel title="C. Government Information">
        <Grid>
          {field("gsis", "GSIS Number")}
          {field("philhealth", "PhilHealth Number")}
          {field("pagibig", "Pag-IBIG Number")}
          {field("tin", "TIN")}
          {field("sss", "SSS Number")}
        </Grid>
      </Panel>

      <Panel title="D. Educational Background">
        <Grid>
          {select("attainment", "Highest Educational Attainment", ATTAINMENTS)}
          {field("course", "Degree / Course")}
          {field("school", "School / University")}
          {field("yearGraduated", "Year Graduated", { placeholder: "YYYY" })}
        </Grid>
      </Panel>

      <Panel
        title="E. Work Experience"
        action={<Button type="button" variant="outline" size="sm" onClick={() => setV((p) => ({ ...p, work: [...p.work, { employer: "", position: "", dates: "" }] }))}><Plus />Add</Button>}
      >
        {v.work.length === 0 ? <p className="text-sm text-muted-foreground">No previous work experience added.</p> : (
          <div className="space-y-3">
            {v.work.map((w, i) => (
              <div key={i} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                <Field id={`we-${i}`} label="Previous Employer"><Input id={`we-${i}`} value={w.employer} onChange={(e) => updateWork(i, "employer", e.target.value)} /></Field>
                <Field id={`wp-${i}`} label="Previous Position"><Input id={`wp-${i}`} value={w.position} onChange={(e) => updateWork(i, "position", e.target.value)} /></Field>
                <Field id={`wd-${i}`} label="Inclusive Dates"><Input id={`wd-${i}`} value={w.dates} placeholder="2015 – 2018" onChange={(e) => updateWork(i, "dates", e.target.value)} /></Field>
                <Button type="button" variant="ghost" size="icon" aria-label="Remove work experience" onClick={() => setV((p) => ({ ...p, work: p.work.filter((_, j) => j !== i) }))}><Trash2 /></Button>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="F. Requirements and Documents"
        action={<Button type="button" variant="outline" size="sm" onClick={() => setV((p) => ({ ...p, documents: [...p.documents, { id: crypto.randomUUID(), name: "", fileName: "", fileData: "", dateSubmitted: "", status: "Pending" }] }))}><Plus />Add</Button>}
      >
        {v.documents.length === 0 ? <p className="text-sm text-muted-foreground">No documents added.</p> : (
          <div className="space-y-3">
            {v.documents.map((d, i) => (
              <div key={d.id} className="grid gap-3 rounded-lg border p-3 md:grid-cols-[1.4fr_1.4fr_1fr_1fr_auto] md:items-end">
                <Field id={`dn-${i}`} label="Document Name"><Input id={`dn-${i}`} value={d.name} onChange={(e) => updateDoc(i, { name: e.target.value })} /></Field>
                <div className="space-y-1.5">
                  <Label>Upload File</Label>
                  <Button type="button" variant="outline" className="w-full justify-start" asChild>
                    <label className="cursor-pointer">
                      <Upload /><span className="truncate">{d.fileName || "Choose file"}</span>
                      <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,image/*" className="sr-only" aria-label={`File for ${d.name || "document"}`} onChange={(e) => void onDocFile(i, e.target.files?.[0])} />
                    </label>
                  </Button>
                </div>
                <Field id={`dd-${i}`} label="Date Submitted"><Input id={`dd-${i}`} type="date" value={d.dateSubmitted} onChange={(e) => updateDoc(i, { dateSubmitted: e.target.value })} /></Field>
                <Field id={`ds-${i}`} label="Status">
                  <Select value={d.status} onValueChange={(s) => updateDoc(i, { status: s as DocStatus })}>
                    <SelectTrigger id={`ds-${i}`} className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>{DOC_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Button type="button" variant="ghost" size="icon" aria-label="Remove document" onClick={() => setV((p) => ({ ...p, documents: p.documents.filter((_, j) => j !== i) }))}><Trash2 /></Button>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button type="button" variant="outline" asChild>
          {employee ? <Link to="/employees/$id" params={{ id: employee.id }}>Cancel</Link> : <Link to="/employees">Cancel</Link>}
        </Button>
        <Button type="submit">{employee ? "Save Changes" : "Add Employee"}</Button>
      </div>
    </form>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

function Field({ id, label, required, error, children }: { id: string; label: string; required?: boolean | undefined; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}{required ? <span className="text-primary"> *</span> : null}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
