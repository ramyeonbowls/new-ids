import { useEffect, useState } from "react"
import { ChevronRightIcon } from "lucide-react"
import { useLocation } from "react-router-dom"

import { AppSidebar } from "@/components/app-sidebar"
import { LoginForm } from "@/components/login-form"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { ApiError, getUser, login, logout, type User } from "@/lib/auth"
import { AppRoutes } from "@/routes/app-routes"
import { getPageTitle } from "@/routes/page-meta"
import { notifyAction } from "@/lib/action-notifications"

const TOKEN_KEY = "ids.auth.token"

type AuthState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "signed-in"; token: string; user: User }
  | { status: "error"; message: string }

function App() {
  const { pathname } = useLocation()
  const [auth, setAuth] = useState<AuthState>({ status: "loading" })
  const [retry, setRetry] = useState(0)
  const [logoutError, setLogoutError] = useState("")
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function restoreSession() {
      try {
        const token = sessionStorage.getItem(TOKEN_KEY)
        if (!token) {
          setAuth({ status: "signed-out" })
          return
        }
        const user = await getUser(token, controller.signal)
        if (!controller.signal.aborted) setAuth({ status: "signed-in", token, user })
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) {
          try {
            sessionStorage.removeItem(TOKEN_KEY)
            setAuth({ status: "signed-out" })
          } catch {
            setAuth({ status: "error", message: "Session storage is unavailable in this browser." })
          }
          return
        }
        setAuth({
          status: "error",
          message: error instanceof Error ? error.message : "Your session could not be checked.",
        })
      }
    }
    void restoreSession()
    return () => controller.abort()
  }, [retry])

  async function handleLogin(email: string, password: string) {
    try {
      const { token, user } = await login(email, password)
      try {
        sessionStorage.setItem(TOKEN_KEY, token)
      } catch {
        await logout(token)
        throw new Error("Session storage is unavailable in this browser.")
      }
      setAuth({ status: "signed-in", token, user })
      notifyAction("success", "Signed in", `Welcome, ${user.name}.`)
    } catch (error) {
      notifyAction(
        "error",
        "Sign in failed",
        error instanceof Error ? error.message : "Please check your credentials.",
      )
      throw error
    }
  }

  async function handleLogout() {
    if (auth.status !== "signed-in" || loggingOut) return
    setLogoutError("")
    setLoggingOut(true)
    try {
      try {
        await logout(auth.token)
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error
      }
      sessionStorage.removeItem(TOKEN_KEY)
      setAuth({ status: "signed-out" })
      notifyAction("success", "Signed out", "Your session has ended.")
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not sign out. Please try again.")
      notifyAction(
        "error",
        "Sign out failed",
        error instanceof Error ? error.message : "Could not sign out. Please try again.",
      )
    } finally {
      setLoggingOut(false)
    }
  }

  if (auth.status === "loading") {
    return (
      <main className="flex min-h-svh items-center justify-center" role="status">
        Checking your session...
      </main>
    )
  }

  if (auth.status === "error") {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
        <p role="alert">{auth.message}</p>
        <Button
          onClick={() => {
            setAuth({ status: "loading" })
            setRetry((value) => value + 1)
          }}
        >
          Try again
        </Button>
      </main>
    )
  }

  if (auth.status === "signed-out") {
    return <LoginForm onLogin={handleLogin} />
  }

  const pageTitle = getPageTitle(pathname)

  return (
    <SidebarProvider className="text-foreground">
      <AppSidebar user={auth.user} onLogout={() => void handleLogout()} />
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b bg-card px-3 sm:px-5">
          <SidebarTrigger />
          <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Breadcrumb">
            {pathname.startsWith("/sales-organizations") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Sales Organization</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/sales-order") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Sales Order</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">
                  {pathname.startsWith("/sales-order/employee")
                    ? "Employee"
                    : pathname.startsWith("/sales-order/salesman")
                      ? "Salesman"
                      : pathname.startsWith("/sales-order/vendor")
                        ? "Vendor"
                        : pathname.startsWith("/sales-order/expedisi")
                          ? "Expedisi"
                          : "Customer"}
                </span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/product-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Product Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                {pathname.includes("/product-hierarchy/level") ? (
                  <>
                    <span className="hidden text-muted-foreground sm:inline">Product Hierarchy</span>
                    <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                  </>
                ) : null}
              </>
            ) : pathname.startsWith("/tax-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Tax Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/gl-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">GL Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/inventory-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">Inventory Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : pathname.startsWith("/cb-master") ? (
              <>
                <span className="hidden text-muted-foreground sm:inline">General Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
                <span className="hidden text-muted-foreground sm:inline">CB Master</span>
                <ChevronRightIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              </>
            ) : (
              <span className="hidden text-muted-foreground sm:inline">Workspace</span>
            )}
            <span className="truncate font-medium">{pageTitle}</span>
          </nav>
          <div className="ml-auto flex items-center">
            <ThemeToggle />
          </div>
        </header>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-8 sm:py-12">
          <AppRoutes user={auth.user} />
          {loggingOut ? <p role="status">Signing out...</p> : null}
          {logoutError ? (
            <p role="alert" className="rounded-md bg-destructive-background px-4 py-3 text-sm text-destructive">
              {logoutError}
            </p>
          ) : null}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default App
