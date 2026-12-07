import { toast } from "sonner";
import { Archive, ArchiveRestore } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { setArchived } from "@/lib/hris/store";
import type { Employee } from "@/lib/hris/types";
import { fullName } from "@/lib/hris/utils";

export function ArchiveButton({ employee, withLabel }: { employee: Employee; withLabel?: boolean }) {
  const archiving = !employee.archived;
  const name = fullName(employee);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={withLabel ? "outline" : "ghost"} size={withLabel ? "default" : "icon"} aria-label={archiving ? `Archive ${name}` : `Restore ${name}`}>
          {archiving ? <Archive /> : <ArchiveRestore />}
          {withLabel ? (archiving ? "Archive" : "Restore") : null}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{archiving ? "Archive this employee?" : "Restore this employee?"}</AlertDialogTitle>
          <AlertDialogDescription>
            {archiving
              ? `${name} (${employee.employeeId}) will be removed from the directory and from all dashboard counts. You can restore the record later.`
              : `${name} (${employee.employeeId}) will return to the directory and dashboard counts.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className={archiving ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
            onClick={() => {
              setArchived(employee.id, archiving);
              toast.success(archiving ? `${name} archived` : `${name} restored`);
            }}
          >
            {archiving ? "Archive" : "Restore"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
