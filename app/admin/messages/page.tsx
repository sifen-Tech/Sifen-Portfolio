"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

type ContactMessage = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
};

export default function AdminMessagesPage() {
  const router = useRouter();

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadMessages = useCallback(async () => {
    const response = await fetch("/api/admin/messages", {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json();

    if (response.status === 401) {
      router.replace("/admin/login");
      return null;
    }

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load messages.");
    }

    return (data.messages || []) as ContactMessage[];
  }, [router]);

  useEffect(() => {
    let active = true;

    loadMessages()
      .then((loaded) => {
        if (active && loaded) setMessages(loaded);
      })
      .catch((err) => {
        console.error("Messages fetch error:", err);
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading messages."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadMessages]);

  async function handleRefresh() {
    setRefreshing(true);
    setError("");
    setNotice("");

    try {
      const loaded = await loadMessages();
      if (loaded) setMessages(loaded);
    } catch (err) {
      console.error("Messages fetch error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading messages."
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function handleDelete(messageId: string) {
    const confirmed = window.confirm(
      "Move this message to Trash? It will remain in your database."
    );

    if (!confirmed) return;

    setDeletingId(messageId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/admin/messages?id=${encodeURIComponent(messageId)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to move message to Trash.");
      }

      setMessages((current) =>
        current.filter((message) => message._id !== messageId)
      );

      setNotice("Message moved to Trash successfully.");
    } catch (err) {
      console.error("Message deletion error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while moving the message."
      );
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toISOString().replace("T", " ").slice(0, 16);
  }

  return (
    <main className="background-glow min-h-screen bg-[#F4F8E9] text-[#1E251A]">
      {/* Header */}
      <header className="border-b border-[#A7B89A]/45 bg-[#F4F8E9]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">
          <Link
            href="/admin"
            className="flex items-center gap-2 text-sm font-semibold text-[#45523D] transition hover:text-[#1E251A]"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#A7B89A] text-[#1E251A]">
              <ShieldCheck size={18} />
            </span>
            <span className="font-bold text-[#1E251A]">
              My Portfolio <span className="text-[#5C704F]">Admin</span>
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6">
        {/* Page heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-3 inline-flex items-center rounded-full bg-[#A7B89A]/45 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E251A]">
              Administration
            </p>

            <h1 className="text-3xl font-bold text-[#1E251A] sm:text-4xl">
              Contact Messages
            </h1>

            <p className="mt-2 text-sm text-[#45523D] sm:text-base">
              Manage messages submitted through your portfolio.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/messages/trash"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#A7B89A] bg-[#FAFDF4] px-4 py-3 text-sm font-bold text-[#1E251A] transition hover:bg-[#A7B89A]/30"
            >
              <Trash2 size={16} />
              View Trash
            </Link>

            <button
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#A7B89A] px-5 py-3 text-sm font-bold text-[#1E251A] transition hover:bg-[#93A685] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh Messages
            </button>
          </div>
        </div>

        {/* Message count */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.06)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#45523D]">
                  Active Messages
                </p>
                <h2 className="mt-2 text-3xl font-bold text-[#1E251A]">
                  {messages.length}
                </h2>
              </div>

              <div className="rounded-xl bg-[#A7B89A] p-3 text-[#1E251A]">
                <Mail size={25} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.06)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#45523D]">
                  Inbox Status
                </p>
                <h2 className="mt-2 text-xl font-bold text-[#1E251A]">
                  {loading ? "Loading..." : "Connected"}
                </h2>
              </div>

              <div className="rounded-xl bg-[#A7B89A] p-3 text-[#1E251A]">
                <MessageSquare size={25} />
              </div>
            </div>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-600/30 bg-red-50 p-4 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-6 rounded-xl border border-[#A7B89A] bg-[#A7B89A]/30 p-4 text-sm font-semibold text-[#1E251A]">
            {notice}
          </div>
        )}

        {/* Messages */}
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-[#1E251A]">Inbox</h2>

          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] py-20">
              <Loader2 className="mb-4 animate-spin text-[#526149]" size={35} />
              <p className="text-sm font-medium text-[#45523D]">
                Loading messages...
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] px-6 py-20 text-center">
              <Inbox className="mb-5 text-[#526149]" size={45} />
              <h3 className="text-xl font-bold text-[#1E251A]">
                Your inbox is empty
              </h3>
              <p className="mt-2 max-w-md text-sm text-[#45523D]">
                New messages submitted through your portfolio will appear here.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <article
                key={message._id}
                className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.06)] transition hover:border-[#8FA281]"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-lg font-bold text-[#1E251A]">
                      {message.subject}
                    </h3>

                    <div className="mt-3 space-y-2 text-sm text-[#45523D]">
                      <p>
                        <span className="font-semibold text-[#1E251A]">
                          From:
                        </span>{" "}
                        {message.name}
                      </p>

                      <p className="break-all">
                        <span className="font-semibold text-[#1E251A]">
                          Email:
                        </span>{" "}
                        <a
                          href={`mailto:${message.email}`}
                          className="font-semibold text-[#45523D] underline decoration-[#A7B89A] decoration-2 underline-offset-2 hover:text-[#1E251A]"
                        >
                          {message.email}
                        </a>
                      </p>

                      <p>
                        <span className="font-semibold text-[#1E251A]">
                          Date:
                        </span>{" "}
                        {formatDate(message.createdAt)} UTC
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(message._id)}
                    disabled={deletingId === message._id}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-600/25 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-800 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    {deletingId === message._id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Move to Trash
                  </button>
                </div>

                <div className="mt-5 border-t border-[#A7B89A]/40 pt-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#526149]">
                    Message
                  </p>

                  <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#45523D]">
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
