import { toast } from "@/components/ui/toast"

export type ActionNotificationType = "success" | "error" | "info" | "warning" | "validation"

export function notifyAction(
  type: ActionNotificationType,
  title: string,
  description?: string,
) {
  toast.add({
    title,
    description,
    type: type === "validation" ? "warning" : type,
  })
}

export function notifyValidation(errors: unknown) {
  if (typeof errors === "object" && errors !== null) {
    const values = Object.values(errors)
      .flatMap((messages) => Array.isArray(messages) ? messages : [messages])
      .filter((message): message is string => typeof message === "string")

    notifyAction(
      "validation",
      "Please check your input",
      values.length > 0 ? values.join(" ") : "One or more fields need attention.",
    )
    return
  }

  notifyAction("validation", "Please check your input", "One or more fields need attention.")
}
