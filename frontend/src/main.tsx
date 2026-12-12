import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"
import { Toaster } from "@/components/ui/toast"
import { BrowserRouter } from "react-router-dom"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/lib/query-client"
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Toaster>
          <DeleteConfirmDialog />
          <App />
        </Toaster>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
