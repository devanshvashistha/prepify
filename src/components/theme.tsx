"use client";

import { Moon, Sun } from "lucide-react";
import { Toaster } from "sonner";
import { useSyncExternalStore } from "react";
import { Button } from "./ui/button";

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function useDarkMode() {
  return useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
}

export function ThemeToasts() {
  return <Toaster theme={useDarkMode() ? "dark" : "light"} position="bottom-right" closeButton />;
}

export function ThemeToggle() {
  const dark = useDarkMode();
  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("prepify-theme", theme);
    } catch {
      // Storage may be disabled. The current page still changes theme.
    }
  }
  return <Button variant="ghost" size="icon" className="ml-auto" aria-label="Dark mode"
    aria-pressed={dark} title={dark ? "Use light mode" : "Use dark mode"} onClick={toggle}>
    <Moon className="light-icon" aria-hidden /><Sun className="dark-icon" aria-hidden />
  </Button>;
}
