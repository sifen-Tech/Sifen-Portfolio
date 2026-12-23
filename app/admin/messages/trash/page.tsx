"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Inbox,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import ThemeToggle from "@/app/components/ThemeToggle";

type DeletedMessage = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  deletedAt: string | null;
};

export default function TrashPage() {
  const router = useRouter();

  const [messages, setMessages] = useState<DeletedMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTrash = useCallback(async () => {
    const response = await fetch("/api/admin/messages/trash", {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json();

    if (response.status === 401) {
      router.replace("/admin/login");
      return null;
    }

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load Trash.");
    }

    return (data.messages || []) as DeletedMessage[];
  }, [router]);

  useEffect(() => {
    let active = true;

    loadTrash()
      .then((loaded) => {
        if (active && loaded) setMessages(loaded);
      })
      .catch((err) => {
        console.error("Trash fetch error:", err);
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load Trash."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadTrash]);

  async function handleRefresh() {
    setRefreshing(true);
    setError("");
    setNotice("");

    try {
      const loaded = await loadTrash();
      if (loaded) setMessages(loaded);
    } catch (err) {
      console.error("Trash fetch error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load Trash."
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function handleRestore(messageId: string) {
    setProcessingId(messageId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/admin/messages/trash?id=${encodeURIComponent(messageId)}`,
        { method: "PATCH" }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to restore message.");
      }

      setMessages((current) =>
        current.filter((message) => message._id !== messageId)
      );

      setNotice("Message restored successfully to your inbox.");
    } catch (err) {
      console.error("Restore error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to restore message."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function handlePermanentDelete(messageId: string) {
    const confirmed = window.confirm(
      "Permanently delete this message? This action cannot be undone."
    );

    if (!confirmed) return;

    setProcessingId(messageId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/admin/messages/trash?id=${encodeURIComponent(messageId)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete message.");
      }

      setMessages((current) =>
        current.filter((message) => message._id !== messageId)
      );

      setNotice("Message permanently deleted from MongoDB.");
    } catch (err) {
      console.error("Permanent delete error:", err);
      setError(
        err instanceof Error ? err.message : "Failed to delete message."
      );
    } finally {
      setProcessingId(null);
    }
  }

  function formatDate(date: string | null) {
    if (!date) return "Unknown";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Unknown";

    return parsedDate.toISOString().replace("T", " ").slice(0, 16) + " UTC";
  }

  return (
    <main className="background-glow min-h-screen bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
      {/* Header */}
      <header className="border-b border-[#A7B89A]/45 bg-[#F4F8E9]/90 backdrop-blur-xl dark:border-[#A7B89A]/20 dark:bg-[#11160F]/88">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">
          <Link
            href="/admin/messages"
            className="flex items-center gap-2 text-sm font-semibold text-[#45523D] transition hover:text-[#1E251A] dark:text-[#B9C6B1] dark:hover:text-[#A7B89A]"
          >
            <ArrowLeft size={18} />
            Back to Inbox
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#A7B89A] text-[#1E251A] dark:text-[#11160F]">
                <ShieldCheck size={18} />
              </span>
              <span className="font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                My Portfolio <span className="text-[#5C704F] dark:text-[#A7B89A]">Admin</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6">
        {/* Heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-3 inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-red-800 dark:bg-red-950/50 dark:text-red-300">
              Message Management
            </p>

            <h1 className="text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA] sm:text-4xl">
              Trash / Recycle Bin
            </h1>

            <p className="mt-2 text-sm text-[#45523D] dark:text-[#B9C6B1] sm:text-base">
              Restore deleted messages or permanently remove them.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#A7B89A] px-5 py-3 text-sm font-bold text-[#1E251A] transition hover:bg-[#93A685] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Trash
          </button>
        </div>

        {/* Warning */}
        <div className="mb-8 flex gap-3 rounded-2xl border border-amber-400/50 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-950/35">
          <AlertTriangle className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-300" size={20} />

          <p className="text-sm leading-6 text-amber-900 dark:text-amber-200/90">
            Messages in Trash are still stored in MongoDB. Restoring returns
            them to your inbox. Permanent deletion cannot be undone.
          </p>
        </div>

        {/* Count */}
        <div className="mb-8 rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.06)] dark:border-[#A7B89A]/25 dark:bg-[#192117]">
          <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">Messages in Trash</p>

          <h2 className="mt-2 text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
            {messages.length}
          </h2>
        </div>

        {/* Feedback */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-600/30 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-6 rounded-xl border border-[#A7B89A] bg-[#A7B89A]/30 p-4 text-sm font-semibold text-[#1E251A] dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA]">
            {notice}
          </div>
        )}

        {/* Trash list */}
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">Deleted Messages</h2>

          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] py-20 dark:border-[#A7B89A]/25 dark:bg-[#192117]">
              <Loader2 className="mb-4 animate-spin text-[#526149] dark:text-[#A7B89A]" size={35} />
              <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">
                Loading Trash...
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] px-6 py-20 text-center dark:border-[#A7B89A]/25 dark:bg-[#192117]">
              <Inbox className="mb-5 text-[#526149] dark:text-[#A7B89A]" size={45} />

              <h3 className="text-xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                Trash is empty
              </h3>

              <p className="mt-2 max-w-md text-sm text-[#45523D] dark:text-[#B9C6B1]">
                Messages you move from your inbox to Trash will appear here.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <article
                key={message._id}
                className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.06)] transition hover:border-red-400/60 dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:hover:border-red-500/40"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-lg font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                      {message.subject}
                    </h3>

                    <div className="mt-3 space-y-2 text-sm text-[#45523D] dark:text-[#B9C6B1]">
                      <p>
                        <span className="font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                          From:
                        </span>{" "}
                        {message.name}
                      </p>

                      <p className="break-all">
                        <span className="font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                          Email:
                        </span>{" "}
                        {message.email}
                      </p>

                      <p>
                        <span className="font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                          Received:
                        </span>{" "}
                        {formatDate(message.createdAt)}
                      </p>

                      <p>
                        <span className="font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                          Deleted:
                        </span>{" "}
                        {formatDate(message.deletedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => handleRestore(message._id)}
                      disabled={processingId === message._id}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#A7B89A] px-4 py-2.5 text-sm font-bold text-[#1E251A] transition hover:bg-[#93A685] disabled:opacity-50 dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
                    >
                      {processingId === message._id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <RotateCcw size={16} />
                      )}
                      Restore
                    </button>

                    <button
                      onClick={() => handlePermanentDelete(message._id)}
                      disabled={processingId === message._id}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-600/25 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50"
                    >
                      <Trash2 size={16} />
                      Delete Permanently
                    </button>
                  </div>
                </div>

                <div className="mt-5 border-t border-[#A7B89A]/40 pt-5 dark:border-[#A7B89A]/20">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#526149] dark:text-[#97A68E]">
                    Original Message
                  </p>

                  <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#45523D] dark:text-[#B9C6B1]">
                    {message.message}
                  </p>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
