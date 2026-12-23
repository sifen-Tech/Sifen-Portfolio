"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

import ThemeToggle from "@/app/components/ThemeToggle";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="background-glow flex min-h-screen items-center justify-center bg-[#F4F8E9] px-4 py-12 text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#45523D] transition-colors hover:text-[#1E251A] dark:text-[#B9C6B1] dark:hover:text-[#A7B89A]"
          >
            <ArrowLeft size={16} />
            Back to Portfolio
          </Link>

          <ThemeToggle />
        </div>

        <div className="rounded-3xl border border-[#A7B89A]/60 bg-[#FAFDF4] p-8 shadow-[0_24px_60px_rgba(82,97,73,0.14)] dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#A7B89A] text-[#1E251A] dark:text-[#11160F]">
              <ShieldCheck size={32} />
            </div>

            <h1 className="text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
              Admin Login
            </h1>

            <p className="mt-2 text-sm text-[#45523D] dark:text-[#B9C6B1]">
              Sign in to manage My Portfolio.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]"
              >
                Email Address
              </label>

              <div className="flex items-center rounded-xl border border-[#A7B89A]/60 bg-[#F4F8E9] px-4 transition-all focus-within:border-[#7B8E6E] focus-within:bg-[#FAFDF4] focus-within:ring-2 focus-within:ring-[#A7B89A]/45 dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:focus-within:border-[#A7B89A] dark:focus-within:bg-[#161D14] dark:focus-within:ring-[#A7B89A]/25">
                <Mail size={18} className="text-[#526149] dark:text-[#97A68E]" />

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your admin email"
                  className="w-full bg-transparent px-3 py-3 text-sm text-[#1E251A] placeholder-[#67755E] outline-none dark:text-[#EFF4EA] dark:placeholder-[#7F8E76]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]"
              >
                Password
              </label>

              <div className="flex items-center rounded-xl border border-[#A7B89A]/60 bg-[#F4F8E9] px-4 transition-all focus-within:border-[#7B8E6E] focus-within:bg-[#FAFDF4] focus-within:ring-2 focus-within:ring-[#A7B89A]/45 dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:focus-within:border-[#A7B89A] dark:focus-within:bg-[#161D14] dark:focus-within:ring-[#A7B89A]/25">
                <Lock size={18} className="text-[#526149] dark:text-[#97A68E]" />

                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent px-3 py-3 text-sm text-[#1E251A] placeholder-[#67755E] outline-none dark:text-[#EFF4EA] dark:placeholder-[#7F8E76]"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-600/30 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#A7B89A] px-5 py-3.5 text-sm font-bold text-[#1E251A] shadow-[0_10px_24px_rgba(82,97,73,0.16)] transition hover:-translate-y-0.5 hover:bg-[#93A685] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-8 border-t border-[#A7B89A]/40 pt-6 text-center dark:border-[#A7B89A]/20">
            <p className="text-xs font-medium text-[#526149] dark:text-[#97A68E]">
              <Lock size={12} className="mr-1 inline" />
              Protected administrator access
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#526149] dark:text-[#97A68E]">
          © 2026 Sifen Beyan. All rights reserved.
        </p>
      </div>
    </main>
  );
}
