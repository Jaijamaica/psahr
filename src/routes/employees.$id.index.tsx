import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, Eye, Mail, MapPin, Pencil, Phone, Printer } from "lucide-react";
import type { CellDef } from "jspdf-autotable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHris } from "@/lib/hris/store";
import type { Employee, EmployeeDocument } from "@/lib/hris/types";
import { formatDate, fullName, yearsOfService } from "@/lib/hris/utils";
import { EmployeeAvatar, InfoGrid, PageLoading, Panel, StatusBadge } from "@/components/hris/common";
import { ArchiveButton } from "@/components/hris/ArchiveButton";
import { supabase, SUPABASE_STORAGE_BUCKET } from "@/lib/supabase";

export const Route = createFileRoute("/employees/$id/")({
  head: () => ({
    meta: [
      { title: "Employee Profile — HRIS" },
      { name: "description", content: "Employee profile and records." },
      { property: "og:title", content: "Employee Profile — HRIS" },
      { property: "og:description", content: "Employee profile and records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { id } = Route.useParams();
  const data = useHris();
  if (!data) return <PageLoading />;
  const e = data.employees.find((x) => x.id === id);
  if (!e) return <p className="text-muted-foreground">Employee not found. <Link to="/employees" className="text-primary">Back to directory</Link></p>;
  const yos = yearsOfService(e.dateHired);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Button variant="ghost" asChild><Link to="/employees"><ArrowLeft />Back to directory</Link></Button>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => window.print()}><Printer />Print Profile</Button>
          <ArchiveButton employee={e} withLabel />
          <Button asChild><Link to="/employees/$id/edit" params={{ id: e.id }}><Pencil />Edit Profile</Link></Button>
        </div>
      </div>

      <section className="rounded-xl border bg-card p-6 shadow-card">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <EmployeeAvatar employee={e} className="size-24 text-2xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-semibold">{fullName(e)}</h2>
              <StatusBadge value={e.employmentStatus} />
              {e.archived ? <StatusBadge value="Archived" /> : null}
            </div>
            <p className="mt-1 text-muted-foreground">{e.position} · {e.department}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              {e.email ? <span className="inline-flex items-center gap-1.5"><Mail className="size-4" />{e.email}</span> : null}
              {e.contactNumber ? <span className="inline-flex items-center gap-1.5"><Phone className="size-4" />{e.contactNumber}</span> : null}
              {e.address ? <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{e.address}</span> : null}
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted/60 p-4 text-sm md:w-80">
            <div><dt className="text-muted-foreground">Employee ID</dt><dd className="font-mono font-medium">{e.employeeId}</dd></div>
            <div><dt className="text-muted-foreground">Type</dt><dd className="font-medium">{e.employmentType}</dd></div>
            <div><dt className="text-muted-foreground">Date Hired</dt><dd className="font-medium">{formatDate(e.dateHired)}</dd></div>
            <div><dt className="text-muted-foreground">Years of Service</dt><dd className="font-medium">{yos} {yos === 1 ? "year" : "years"}</dd></div>
          </dl>
        </div>
      </section>

      <Tabs defaultValue="overview">
        <TabsList className="h-auto flex-wrap justify-start print:hidden">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="personal">Personal Information</TabsTrigger>
          <TabsTrigger value="employment">Employment Information</TabsTrigger>
          <TabsTrigger value="gov">Government IDs</TabsTrigger>
          <TabsTrigger value="education">Education & Work Experience</TabsTrigger>
          <TabsTrigger value="documents">Requirements & Documents</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4 space-y-4"><Overview e={e} /></TabsContent>
        <TabsContent value="personal" className="mt-4"><Personal e={e} /></TabsContent>
        <TabsContent value="employment" className="mt-4"><Employment e={e} /></TabsContent>
        <TabsContent value="gov" className="mt-4"><Gov e={e} /></TabsContent>
        <TabsContent value="education" className="mt-4"><Education e={e} /></TabsContent>
        <TabsContent value="documents" className="mt-4"><Documents e={e} /></TabsContent>
      </Tabs>

      {/* Full record for printing */}
      <div className="hidden space-y-4 print:block">
        <Personal e={e} /><Employment e={e} /><Gov e={e} /><Education e={e} /><Documents e={e} />
      </div>
    </div>
  );
}

const Overview = ({ e }: { e: Employee }) => (
  <Panel title="Summary">
    <InfoGrid items={[
      ["Position", e.position], ["Department", e.department], ["Salary Grade", e.salaryGrade],
      ["Immediate Supervisor", e.supervisor], ["Office Assignment", e.office], ["Emergency Contact", e.emergencyName ? `${e.emergencyName} · ${e.emergencyNumber}` : ""],
      ["Documents on file", `${e.documents.filter((d) => d.status === "Submitted").length} of ${e.documents.length} submitted`],
      ["Record created", formatDate(e.createdAt)], ["Last updated", formatDate(e.updatedAt)],
    ]} />
  </Panel>
);

const Personal = ({ e }: { e: Employee }) => (
  <Panel title="Personal Information">
    <InfoGrid items={[
      ["First Name", e.firstName], ["Middle Name", e.middleName], ["Last Name", e.lastName], ["Suffix", e.suffix],
      ["Date of Birth", formatDate(e.dateOfBirth)], ["Sex", e.sex], ["Civil Status", e.civilStatus],
      ["Personal Email", e.email], ["Contact Number", e.contactNumber], ["Complete Address", e.address],
      ["Emergency Contact Person", e.emergencyName], ["Emergency Contact Number", e.emergencyNumber],
    ]} />
  </Panel>
);

const Employment = ({ e }: { e: Employee }) => (
  <Panel title="Employment Information">
    <InfoGrid items={[
      ["Position Title", e.position], ["Salary Grade", e.salaryGrade], ["Department / Section", e.department],
      ["Employment Type", e.employmentType], ["Employment Status", <StatusBadge key="s" value={e.employmentStatus} />],
      ["Date Hired", formatDate(e.dateHired)], ["Years of Service", String(yearsOfService(e.dateHired))],
      ["Office Assignment", e.office], ["Immediate Supervisor", e.supervisor],
    ]} />
  </Panel>
);

const Gov = ({ e }: { e: Employee }) => (
  <Panel title="Government IDs">
    <InfoGrid items={[["GSIS Number", e.gsis], ["PhilHealth Number", e.philhealth], ["Pag-IBIG Number", e.pagibig], ["TIN", e.tin], ["SSS Number", e.sss]]} />
  </Panel>
);

const Education = ({ e }: { e: Employee }) => (
  <div className="space-y-4">
    <Panel title="Educational Background">
      <InfoGrid items={[["Highest Attainment", e.attainment], ["Degree / Course", e.course], ["School / University", e.school], ["Year Graduated", e.yearGraduated]]} />
    </Panel>
    <Panel title="Work Experience">
      {e.work.length === 0 ? <p className="text-sm text-muted-foreground">No previous work experience recorded.</p> : (
        <ul className="divide-y">
          {e.work.map((w, i) => (
            <li key={i} className="py-3 first:pt-0 last:pb-0">
              <p className="font-medium">{w.position || "—"}</p>
              <p className="text-sm text-muted-foreground">{w.employer} · {w.dates}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  </div>
);

const Documents = ({ e }: { e: Employee }) => {
  const [selectedDocument, setSelectedDocument] = useState<EmployeeDocument | null>(null);
  const extension = selectedDocument?.fileName.split(".").pop()?.toLowerCase();
  const isSpreadsheet = extension === "xlsx" || extension === "xls" || extension === "csv";
  const isDocx = extension === "docx";
  const isImage =
    selectedDocument?.fileType?.startsWith("image/") ||
    selectedDocument?.fileData.startsWith("data:image/") ||
    /\.(png|jpe?g|gif|webp|bmp)$/i.test(selectedDocument?.fileName ?? "");
  const isPdf =
    selectedDocument?.fileType === "application/pdf" ||
    selectedDocument?.fileData.startsWith("data:application/pdf") ||
    extension === "pdf";
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [docxLoading, setDocxLoading] = useState(false);
  const docxContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedDocument) {
      setPreviewUrl(null);
      setDownloadUrl(null);
      setPreviewBlob(null);
      setPreviewError(null);
      setPreviewLoading(false);
      return;
    }

    let active = true;
    const objectUrls: string[] = [];
    setPreviewUrl(null);
    setDownloadUrl(null);
    setPreviewBlob(null);
    setPreviewError(null);
    setPreviewLoading(true);

    const loadPreview = async () => {
      try {
        let content: string | Blob = selectedDocument.fileData;
        let originalUrl = selectedDocument.fileData;

        if (selectedDocument.fileStoragePath) {
          if (!supabase) {
            throw new Error("Supabase is not configured.");
          }
          const { data, error } = await supabase.storage
            .from(SUPABASE_STORAGE_BUCKET)
            .download(selectedDocument.fileStoragePath);
          if (error) throw error;
          content = data;
          setPreviewBlob(data);
          originalUrl = URL.createObjectURL(data);
          objectUrls.push(originalUrl);
        } else if (!selectedDocument.fileData.startsWith("data:")) {
          throw new Error("This document has no readable file data.");
        } else if (isDocx) {
          const response = await fetch(selectedDocument.fileData);
          if (!response.ok) throw new Error("Could not read the uploaded Word document.");
          const blob = await response.blob();
          content = blob;
          setPreviewBlob(blob);
        }

        if (!active) return;
        setDownloadUrl(originalUrl);

        if (isSpreadsheet) {
          const result = await readSpreadsheet(content);
          if (!active) return;
          if ("error" in result) throw new Error(result.error);
          const pdf = await createSpreadsheetPdf(result.sheets);
          if (!active) return;
          const pdfUrl = URL.createObjectURL(pdf);
          objectUrls.push(pdfUrl);
          setPreviewUrl(pdfUrl);
        } else {
          setPreviewUrl(originalUrl);
        }
      } catch (error) {
        console.error("Could not load employee document", error);
        if (active) {
          setPreviewError(
            isSpreadsheet
              ? "Could not convert this spreadsheet to a PDF preview. Download the original file to view it."
              : "Could not load this file. Check the storage bucket and its access policies.",
          );
        }
      } finally {
        if (active) setPreviewLoading(false);
      }
    };

    void loadPreview();

    return () => {
      active = false;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [isDocx, isSpreadsheet, selectedDocument]);

  useEffect(() => {
    const container = docxContainerRef.current;
    if (!isDocx || !previewBlob || !container) return;

    let active = true;
    container.replaceChildren();
    setDocxLoading(true);
    void import("docx-preview")
      .then(({ renderAsync }) =>
        renderAsync(previewBlob, container, undefined, {
          inWrapper: true,
          breakPages: true,
          ignoreWidth: true,
        }),
      )
      .catch((error: unknown) => {
        console.error("Could not render employee Word document", error);
        if (active) {
          setPreviewError("This Word document could not be previewed. Try downloading the original file.");
        }
      })
      .finally(() => {
        if (active) setDocxLoading(false);
      });

    return () => {
      active = false;
      container.replaceChildren();
    };
  }, [isDocx, previewBlob]);

  const openDocument = (document: EmployeeDocument) => {
    setSelectedDocument(document);
  };

  return (
    <>
      <Panel title="Requirements & Documents">
        {e.documents.length === 0 ? <p className="text-sm text-muted-foreground">No documents recorded.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr><th className="py-2 font-medium">Document</th><th className="py-2 font-medium">File</th><th className="py-2 font-medium">Date Submitted</th><th className="py-2 font-medium">Status</th></tr>
              </thead>
              <tbody>
                {e.documents.map((d) => (
                  <tr key={d.id} className="border-t">
                    <td className="py-2.5 font-medium">{d.name}</td>
                    <td className="py-2.5">
                      {d.fileData || d.fileStoragePath ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDocument(d)}
                            className="inline-flex max-w-[260px] items-center gap-1 truncate text-primary hover:underline"
                          >
                            <Eye className="size-3.5 shrink-0" />
                            <span className="truncate">{d.fileName}</span>
                          </button>
                          {d.fileData ? (
                            <a
                              href={d.fileData}
                              download={d.fileName}
                              aria-label={`Download ${d.fileName}`}
                              title="Download file"
                              className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                            >
                              <Download className="size-3.5" />
                            </a>
                          ) : null}
                        </div>
                      ) : <span className="text-muted-foreground">No file</span>}
                    </td>
                    <td className="py-2.5">{formatDate(d.dateSubmitted)}</td>
                    <td className="py-2.5"><StatusBadge value={d.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Dialog
        open={selectedDocument !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedDocument(null);
        }}
      >
        {selectedDocument ? (
          <DialogContent className="flex h-[min(88vh,900px)] max-w-6xl flex-col gap-4 overflow-hidden">
            <DialogHeader className="pr-8">
              <DialogTitle className="truncate">{selectedDocument.fileName}</DialogTitle>
              <DialogDescription>{selectedDocument.name}</DialogDescription>
            </DialogHeader>

            {isDocx ? (
              previewError ? (
                <PreviewMessage message={previewError} />
              ) : (
                <div className="min-h-0 flex-1 overflow-auto rounded-lg bg-muted/40 p-3">
                  {previewLoading || docxLoading ? (
                    <p className="mb-3 text-center text-sm text-muted-foreground">
                      {previewLoading ? "Loading file…" : "Rendering Word document…"}
                    </p>
                  ) : null}
                  <div ref={docxContainerRef} className="w-full min-w-0" />
                </div>
              )
            ) : previewLoading ? (
              <PreviewMessage
                message={isSpreadsheet ? "Converting spreadsheet to PDF…" : "Loading file…"}
              />
            ) : previewError ? (
              <PreviewMessage message={previewError} />
            ) : isSpreadsheet || isPdf ? (
              <iframe
                title={`${selectedDocument.fileName} PDF preview`}
                src={previewUrl ?? undefined}
                className="min-h-0 flex-1 rounded-lg border bg-white"
              />
            ) : isImage ? (
              <div className="grid min-h-0 flex-1 place-items-center overflow-auto rounded-lg bg-muted/40 p-3">
                <img
                  src={previewUrl ?? undefined}
                  alt={selectedDocument.fileName}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ) : (
              <PreviewMessage message="Preview is not available for this file type. You can download it instead." />
            )}

            {downloadUrl ? (
              <div className="flex shrink-0 justify-end">
                <Button variant="outline" asChild>
                  <a href={downloadUrl} download={selectedDocument.fileName}>
                    <Download />
                    Download original file
                  </a>
                </Button>
              </div>
            ) : null}
          </DialogContent>
        ) : null}
      </Dialog>
    </>
  );
};

type SpreadsheetMerge = {
  startRow: number;
  startColumn: number;
  endRow: number;
  endColumn: number;
};

type SpreadsheetSheet = {
  name: string;
  rows: unknown[][];
  merges: SpreadsheetMerge[];
  columnWidths: number[];
  rowHeights: number[];
};

type SpreadsheetPreview = {
  sheets: SpreadsheetSheet[];
} | {
  error: string;
};

async function readSpreadsheet(content: string | Blob): Promise<SpreadsheetPreview> {
  try {
    const XLSX = await import("@e965/xlsx");
    const workbookData = content instanceof Blob
      ? await content.arrayBuffer()
      : content.slice(content.indexOf(",") + 1);
    const workbook = XLSX.read(workbookData, {
      type: content instanceof Blob ? "array" : "base64",
      cellStyles: true,
    });
    return {
      sheets: workbook.SheetNames.map((name) => {
        const worksheet = workbook.Sheets[name]!;
        return {
          name,
          rows: XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
            header: 1,
            defval: "",
          }),
          merges: (worksheet["!merges"] ?? []).map(({ s, e }) => ({
            startRow: s.r,
            startColumn: s.c,
            endRow: e.r,
            endColumn: e.c,
          })),
          columnWidths: (worksheet["!cols"] ?? []).map((column) =>
            Math.min(600, Math.max(32, column.wpx ?? (column.wch ? column.wch * 7 : 100))),
          ),
          rowHeights: (worksheet["!rows"] ?? []).map((row) =>
            Math.min(600, Math.max(18, row.hpx ?? (row.hpt ? row.hpt * (4 / 3) : 26))),
          ),
        };
      }),
    };
  } catch (error) {
    console.error("Could not preview employee spreadsheet", error);
    return { error: "This spreadsheet could not be opened. Try downloading the original file." };
  }
}

async function createSpreadsheetPdf(sheets: SpreadsheetSheet[]) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
    compress: true,
  });

  sheets.forEach((sheet, sheetIndex) => {
    if (sheetIndex > 0) pdf.addPage();

    const columnCount = Math.max(
      sheet.columnWidths.length,
      ...sheet.rows.map((row) => row.length),
      ...sheet.merges.map((merge) => merge.endColumn + 1),
    );
    const mergeStarts = new Map<string, SpreadsheetMerge>();
    const mergedCells = new Set<string>();
    for (const merge of sheet.merges) {
      mergeStarts.set(`${merge.startRow}:${merge.startColumn}`, merge);
      for (let row = merge.startRow; row <= merge.endRow; row += 1) {
        for (let column = merge.startColumn; column <= merge.endColumn; column += 1) {
          if (row !== merge.startRow || column !== merge.startColumn) {
            mergedCells.add(`${row}:${column}`);
          }
        }
      }
    }

    const body: CellDef[][] = sheet.rows.map((row, rowIndex) => {
      const cells: CellDef[] = [{ content: String(rowIndex + 1), styles: { halign: "right" } }];
      for (let column = 0; column < columnCount; column += 1) {
        if (mergedCells.has(`${rowIndex}:${column}`)) continue;
        const merge = mergeStarts.get(`${rowIndex}:${column}`);
        const minCellHeight = Math.min(250, Math.max(12, (sheet.rowHeights[rowIndex] ?? 26) * 0.55));
        cells.push({
          content: String(row[column] ?? ""),
          colSpan: merge ? merge.endColumn - merge.startColumn + 1 : 1,
          rowSpan: merge ? merge.endRow - merge.startRow + 1 : 1,
          styles: { minCellHeight },
        });
      }
      return cells;
    });

    const columnStyles: Record<number, { cellWidth: number }> = { 0: { cellWidth: 26 } };
    sheet.columnWidths.forEach((width, column) => {
      columnStyles[column + 1] = {
        cellWidth: Math.min(320, Math.max(22, width * 0.55)),
      };
    });

    autoTable(pdf, {
      startY: 38,
      head: [["#", ...Array.from({ length: columnCount }, (_, column) => columnLabel(column))]],
      body,
      margin: { top: 38, right: 24, bottom: 24, left: 24 },
      columnStyles,
      styles: {
        fontSize: 6,
        cellPadding: 2,
        overflow: "linebreak",
        valign: "top",
        lineColor: [205, 205, 205],
        textColor: [35, 35, 35],
      },
      headStyles: {
        fillColor: [238, 238, 238],
        textColor: [35, 35, 35],
        fontStyle: "bold",
      },
      horizontalPageBreak: true,
      horizontalPageBreakRepeat: 0,
      didDrawPage: () => {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.text(sheet.name, 24, 22);
      },
    });
  });

  return pdf.output("blob");
}

function columnLabel(index: number) {
  let number = index;
  let label = "";
  do {
    label = String.fromCharCode((number % 26) + 65) + label;
    number = Math.floor(number / 26) - 1;
  } while (number >= 0);
  return label;
}

function PreviewMessage({ message }: { message: string }) {
  return (
    <div className="grid min-h-0 flex-1 place-items-center rounded-lg border border-dashed bg-muted/20 p-8 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
