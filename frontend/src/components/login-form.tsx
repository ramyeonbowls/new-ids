import { useState, type FormEvent } from "react"
import { LockKeyholeIcon, OrbitIcon, ShieldCheckIcon } from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function LoginForm({ onLogin }: { onLogin: (email: string, password: string) => Promise<void> }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setPending(true)
    try {
      await onLogin(email, password)
      setPassword("")
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sign-in failed. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,#e8edf5_0,transparent_34%),radial-gradient(circle_at_bottom_right,#edf4ed_0,transparent_28%)] opacity-80 dark:opacity-20"
      />
      <header className="flex h-16 items-center justify-between border-b border-border/70 bg-background/80 px-4 backdrop-blur sm:px-8">
        <div className="flex items-center gap-2 text-base font-semibold">
          <div className="flex size-8 items-center justify-center rounded-lg border bg-card shadow-sm">
            <OrbitIcon aria-hidden="true" className="size-4" />
          </div>
          <span>IDS</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">Workspace</span>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 sm:py-16">
        <section className="grid w-full max-w-5xl overflow-hidden rounded-2xl border bg-card shadow-[0_24px_80px_rgba(30,41,59,0.10)] lg:grid-cols-[1.08fr_0.92fr]">
          <div className="relative hidden min-h-[560px] flex-col justify-between border-r p-10 lg:flex">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ShieldCheckIcon className="size-4" />
              Secure workspace
            </div>
            <div className="max-w-md">
              <p className="mb-5 text-sm font-medium text-muted-foreground">IDS Workspace</p>
              <h1 className="text-5xl leading-[1.02] font-semibold tracking-[-3px]">
                Your work,
                <br />
                in one place.
              </h1>
              <p className="mt-6 max-w-sm text-base leading-7 text-muted-foreground">
                Sign in to access your account and continue to your workspace.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-500" />
              Workspace services available
            </div>
          </div>
          <div className="flex min-h-[520px] items-center px-6 py-10 sm:px-10 lg:min-h-[560px]">
            <div className="flex w-full flex-col gap-7">
              <div className="flex flex-col gap-2">
                <div className="mb-2 flex size-10 items-center justify-center rounded-xl border bg-background lg:hidden">
                  <LockKeyholeIcon className="size-5" />
                </div>
                <h2 className="text-2xl leading-8 font-semibold tracking-[-0.8px]">Sign in to IDS</h2>
                <CardDescription>Enter your account details to continue.</CardDescription>
              </div>
              <Card className="border-0 shadow-none [--card-spacing:0]">
                <CardContent className="p-0">
                  <form onSubmit={handleSubmit}>
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="username"
                          placeholder="name@example.com"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          required
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="password">Password</FieldLabel>
                        <Input
                          id="password"
                          name="password"
                          type="password"
                          autoComplete="current-password"
                          placeholder="Enter your password"
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          required
                        />
                      </Field>
                      {error ? (
                        <p
                          role="alert"
                          className="rounded-md bg-destructive-background px-4 py-3 text-sm text-destructive"
                        >
                          {error}
                        </p>
                      ) : null}
                      <Field>
                        <Button type="submit" disabled={pending} className="h-11">
                          {pending ? "Signing in..." : "Sign in"}
                        </Button>
                      </Field>
                    </FieldGroup>
                  </form>
                </CardContent>
              </Card>
              <p className="text-xs leading-5 text-muted-foreground">
                Use the account assigned to you by your workspace administrator.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border/70 px-4 py-5 text-xs text-muted-foreground sm:px-8">
        IDS / Workspace
      </footer>
    </div>
  )
}
