"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavItem {
  name: string;
  href: string;
}

interface MobileNavProps {
  items: NavItem[];
}

export default function MobileNav({ items }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-navigation-menu"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#A7B89A]/70 bg-[#FAFDF4] text-[#1E251A] shadow-sm transition-all hover:bg-[#A7B89A]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] dark:border-[#A7B89A]/35 dark:bg-[#192117] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/25 dark:focus-visible:outline-[#A7B89A]"
      >
        {open ? (
          <X size={18} aria-hidden="true" />
        ) : (
          <Menu size={18} aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          id="mobile-navigation-menu"
          className="fixed inset-x-0 top-[76px] z-40 border-b border-[#A7B89A]/45 bg-[#FAFDF4] px-5 py-4 shadow-[0_18px_38px_rgba(30,37,26,0.14)] dark:border-[#A7B89A]/20 dark:bg-[#161D14] dark:shadow-[0_18px_38px_rgba(0,0,0,0.45)] sm:px-6"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {items.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#1E251A] transition-colors hover:bg-[#A7B89A]/30 dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/15"
              >
                {item.name}
              </a>
            ))}

            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#A7B89A] px-5 py-2.5 text-sm font-bold text-[#1E251A] transition-all hover:bg-[#93A685] dark:text-[#11160F] dark:hover:bg-[#B8C7AC] sm:hidden"
            >
              Let&apos;s Talk <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
