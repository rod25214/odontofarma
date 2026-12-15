"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return true;
    const stored = window.localStorage.getItem("odontofarma:theme");
    if (stored) return stored === "dark";
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("odontofarma:theme", next ? "dark" : "light");
  }

  return (
    <Button variant="outline" size="sm" onClick={toggle} className="w-full justify-start gap-2">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      {dark ? "Tema claro" : "Tema escuro"}
    </Button>
  );
}
