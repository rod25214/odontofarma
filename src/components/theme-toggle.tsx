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
    // Recolor the top system bar to the theme background: dark gray-black
    // in dark theme, white in light theme. (The installed app's bottom bar
    // is fixed at install time by the manifest and does not follow this.)
    const bg = dark ? "#0a0a0a" : "#ffffff";
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((el) => el.removeAttribute("media"));
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = bg;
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
