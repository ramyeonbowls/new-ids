import { useEffect, useState } from "react"
import { Trash2Icon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { resolveDeleteConfirmation, type DeleteConfirmationRequest } from "@/lib/confirm-delete"

export function DeleteConfirmDialog() {
  const [request, setRequest] = useState<DeleteConfirmationRequest | null>(null)

  useEffect(() => {
    function handleRequest(event: Event) {
      const customEvent = event as CustomEvent<DeleteConfirmationRequest>
      setRequest(customEvent.detail)
    }

    window.addEventListener("ids:delete-confirm-request", handleRequest)
    return () => window.removeEventListener("ids:delete-confirm-request", handleRequest)
  }, [])

  function close(confirmed: boolean) {
    if (!request) return
    resolveDeleteConfirmation(request.id, confirmed)
    setRequest(null)
  }

  return (
    <AlertDialog open={request !== null} onOpenChange={(open) => !open && close(false)}>
      <AlertDialogContent size="sm">
        <AlertDialogHeader className="flex flex-col items-center gap-2">
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon data-icon="inline-start" />
          </AlertDialogMedia>
          <AlertDialogTitle>{request?.title ?? "Delete record?"}</AlertDialogTitle>
          <AlertDialogDescription>{request?.description ?? "This action cannot be undone."}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex justify-center p-2">
          <AlertDialogCancel className="flex-1 h-8" onClick={() => close(false)}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction className="flex-1 h-8" onClick={() => close(true)}>
            <Trash2Icon data-icon="inline-start" size={16} />
            Delete record
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
