export type DeleteConfirmationRequest = {
  id: string
  title: string
  description: string
}

const resolvers = new Map<string, (confirmed: boolean) => void>()

export function confirmDelete(title: string, description = "This action cannot be undone."): Promise<boolean> {
  const id = crypto.randomUUID()

  return new Promise((resolve) => {
    resolvers.set(id, resolve)
    window.dispatchEvent(
      new CustomEvent<DeleteConfirmationRequest>("ids:delete-confirm-request", {
        detail: { id, title, description },
      }),
    )
  })
}

export function resolveDeleteConfirmation(id: string, confirmed: boolean) {
  const resolve = resolvers.get(id)
  if (!resolve) return
  resolvers.delete(id)
  resolve(confirmed)
}
