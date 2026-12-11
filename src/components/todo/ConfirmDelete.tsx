import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";

type Props = { listName: string | null; onOpenChange: (open: boolean) => void; onConfirm: () => void };

export function ConfirmDeleteList({ listName, onOpenChange, onConfirm }: Props) {
  return (
    <AlertDialog open={listName !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">Delete “{listName}”?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the list and all of its items. This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
          <AlertDialogAction className={buttonVariants({ variant: "destructive", className: "h-11" })} onClick={onConfirm}>
            Delete list
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
