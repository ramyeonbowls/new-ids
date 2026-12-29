import { useState } from "react"
import { Button } from "@/components/ui/button"
import { PaymentList } from "./payments"
import { TemplateList } from "./templates"

const TABS = [
  ["payments", "AR Payment"],
  ["templates", "Default Details"],
] as const

export function ARPaymentPage() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("payments")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-medium text-muted-foreground">GENERAL MASTER / AR MASTER</p>
        <h1 className="text-2xl font-semibold tracking-tight">Master AR Payment</h1>
        <p className="text-sm text-muted-foreground">Manage AR payment methods and their filter rows.</p>
      </div>
      <div className="flex gap-2">
        {TABS.map(([value, label]) => (
          <Button
            key={value}
            variant={tab === value ? "default" : "outline"}
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      {tab === "payments" ? <PaymentList /> : <TemplateList />}
    </div>
  )
}
