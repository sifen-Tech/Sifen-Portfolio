"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_EVENT = "sifdev-theme-change";

function subscribe(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  return false;
}

export default function ThemeToggle() {
  const isDark = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  function toggleTheme() {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);

    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted environments.
    }

    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      suppressHydrationWarning
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#A7B89A]/70 bg-[#FAFDF4] text-[#1E251A] shadow-sm transition-all hover:bg-[#A7B89A]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] dark:border-[#A7B89A]/35 dark:bg-[#192117] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/25 dark:focus-visible:outline-[#A7B89A]"
    >
      {isDark ? (
        <Sun size={18} className="text-[#A7B89A]" aria-hidden="true" />
      ) : (
        <Moon size={18} className="text-[#1E251A]" aria-hidden="true" />
      )}
    </button>
  );
}
