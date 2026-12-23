"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";

import ThemeToggle from "@/app/components/ThemeToggle";

type Admin = {
  name: string;
  email: string;
  role: string;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    async function checkAdmin() {
      try {
        const response = await fetch("/api/admin/me", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          router.replace("/admin/login");
          return;
        }

        setAdmin(data.admin);
      } catch (error) {
        console.error("Admin verification failed:", error);
        router.replace("/admin/login");
      } finally {
        setLoading(false);
      }
    }

    checkAdmin();
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <main className="background-glow flex min-h-screen items-center justify-center gap-3 bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
        <Loader2 className="animate-spin text-[#526149] dark:text-[#A7B89A]" size={24} />
        <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">
          Loading admin dashboard...
        </p>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="background-glow flex min-h-screen items-center justify-center bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
        <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">
          Redirecting to login...
        </p>
      </main>
    );
  }

  return (
    <main className="background-glow min-h-screen bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
      <header className="border-b border-[#A7B89A]/45 bg-[#F4F8E9]/90 backdrop-blur-xl dark:border-[#A7B89A]/20 dark:bg-[#11160F]/88">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#A7B89A] text-[#1E251A] dark:text-[#11160F]">
              <ShieldCheck size={22} />
            </span>

            <span className="text-lg font-bold text-[#1E251A] dark:text-[#EFF4EA] sm:text-xl">
              My Portfolio{" "}
              <span className="text-[#5C704F] dark:text-[#A7B89A]">Admin</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-xl border border-[#A7B89A] bg-[#FAFDF4] px-4 py-2 text-sm font-semibold text-[#1E251A] transition hover:bg-[#A7B89A]/30 dark:border-[#A7B89A]/35 dark:bg-[#192117] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20 sm:inline-flex"
            >
              View Site
              <ArrowUpRight size={15} />
            </Link>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 rounded-xl border border-red-600/25 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50"
            >
              <LogOut size={16} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-6">
        <div className="mb-10">
          <p className="mb-3 inline-flex items-center rounded-full bg-[#A7B89A]/45 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E251A] dark:border dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/15 dark:text-[#A7B89A]">
            Administration
          </p>

          <h1 className="text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA] md:text-4xl">
            Welcome, {admin.name}!
          </h1>

          <p className="mt-2 text-sm text-[#45523D] dark:text-[#B9C6B1] sm:text-base">
            Manage your portfolio projects, profile media, and contact messages from one place.
          </p>
        </div>

        <div className="mb-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/projects" className="group block">
            <DashboardCard
              icon={<FolderKanban size={24} />}
              title="Projects"
              description="Create, edit, publish, and organize your portfolio projects."
              interactive
            />
          </Link>

          <Link href="/admin/messages" className="group block">
            <DashboardCard
              icon={<MessageSquare size={24} />}
              title="Messages"
              description="View messages submitted through your contact form."
              interactive
            />
          </Link>

          <Link href="/admin/messages/trash" className="group block">
            <DashboardCard
              icon={<Trash2 size={24} />}
              title="Trash"
              description="Restore deleted messages or remove them permanently."
              interactive
            />
          </Link>

          <Link href="/admin/profile" className="group block">
            <DashboardCard
              icon={<UserRound size={24} />}
              title="Profile Settings"
              description="Upload and manage your profile photo and resume."
              interactive
            />
          </Link>
        </div>

        <div className="rounded-3xl border border-[#8A9C7D]/60 bg-[#A7B89A] p-6 text-[#1E251A] shadow-[0_18px_45px_rgba(82,97,73,0.16)] dark:border-[#A7B89A]/25 dark:bg-[#1E261B] dark:text-[#EFF4EA] dark:shadow-[0_18px_45px_rgba(0,0,0,0.4)] sm:p-8">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#F4F8E9] text-[#1E251A] dark:bg-[#A7B89A] dark:text-[#11160F]">
              <LayoutDashboard size={20} />
            </span>

            <h2 className="text-xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
              Dashboard Overview
            </h2>
          </div>

          <p className="text-sm leading-7 text-[#232B1E] dark:text-[#C5D2BD]">
            Your administrator account is authenticated. Use the cards above to
            manage projects, update your profile photo and resume, or review
            incoming messages.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E251A]/15 pt-5 dark:border-[#A7B89A]/20">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E251A] dark:text-[#DCE6D4]">
              <Mail size={14} />
              <span>
                Signed in as {admin.email} · Role: {admin.role}
              </span>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4F8E9] px-4 py-2 text-xs font-bold text-[#1E251A] transition hover:bg-white dark:bg-[#A7B89A] dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
            >
              Open Public Portfolio
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function DashboardCard({
  icon,
  title,
  description,
  interactive = false,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={`flex h-full flex-col rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.08)] transition-all duration-300 dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)] ${
        interactive
          ? "group-hover:-translate-y-1 group-hover:border-[#8FA281] group-hover:shadow-[0_16px_38px_rgba(82,97,73,0.14)] dark:group-hover:border-[#A7B89A]/70"
          : ""
      }`}
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="inline-flex rounded-xl bg-[#A7B89A] p-3 text-[#1E251A] transition-transform duration-300 group-hover:scale-105 dark:text-[#11160F]">
          {icon}
        </div>
        {interactive && (
          <ArrowUpRight
            size={18}
            className="text-[#526149] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1E251A] dark:text-[#97A68E] dark:group-hover:text-[#A7B89A]"
          />
        )}
      </div>

      <h3 className="mb-2 text-lg font-bold text-[#1E251A] dark:text-[#EFF4EA]">{title}</h3>

      <p className="text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1]">{description}</p>
    </div>
  );
}
