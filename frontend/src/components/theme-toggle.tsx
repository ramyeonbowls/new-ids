import { useEffect, useRef, useState } from "react"
import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"))
  const hasPreference = useRef(false)

  useEffect(() => {
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
    try {
      const savedTheme = localStorage.getItem("ids.theme")
      hasPreference.current = savedTheme === "light" || savedTheme === "dark"
    } catch (error) {
      console.warn("Theme preference could not be read.", error)
    }

    function applyTheme(dark: boolean) {
      document.documentElement.classList.toggle("dark", dark)
      setIsDark(dark)
    }

    function handleSystemChange(event: MediaQueryListEvent) {
      if (!hasPreference.current) applyTheme(event.matches)
    }

    function handleStorageChange(event: StorageEvent) {
      if (event.key !== "ids.theme" && event.key !== null) return
      hasPreference.current = event.newValue === "light" || event.newValue === "dark"
      applyTheme(hasPreference.current ? event.newValue === "dark" : systemTheme.matches)
    }

    systemTheme.addEventListener("change", handleSystemChange)
    window.addEventListener("storage", handleStorageChange)
    return () => {
      systemTheme.removeEventListener("change", handleSystemChange)
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [])

  function toggleTheme() {
    const nextIsDark = !isDark
    hasPreference.current = true
    document.documentElement.classList.toggle("dark", nextIsDark)
    setIsDark(nextIsDark)
    try {
      localStorage.setItem("ids.theme", nextIsDark ? "dark" : "light")
    } catch (error) {
      console.warn("Theme preference could not be saved.", error)
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Activate light theme" : "Activate dark theme"}
      onClick={toggleTheme}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}
