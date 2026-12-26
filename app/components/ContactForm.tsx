"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle, Loader2, Send } from "lucide-react";

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    message: "",
    success: false,
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function validateForm() {
    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || !email || !subject || !message) {
      return "Please fill in all required fields.";
    }

    if (email.includes("..") || !EMAIL_PATTERN.test(email)) {
      return "Please enter a valid email address.";
    }

    if (
      name.length > 100 ||
      email.length > 254 ||
      subject.length > 150 ||
      message.length > 5000
    ) {
      return "One or more fields exceed the maximum allowed length.";
    }

    return null;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    const validationError = validateForm();
    if (validationError) {
      setFeedback({
        message: validationError,
        success: false,
      });
      return;
    }

    setLoading(true);
    setFeedback({ message: "", success: false });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          website: formData.website,
        }),
      });

      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to send message.");
      }

      setFeedback({
        message: result.message || "Your message was sent successfully!",
        success: true,
      });

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
        website: "",
      });
    } catch (error) {
      setFeedback({
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        success: false,
      });
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#A7B89A]/60 bg-[#F4F8E9] px-4 py-3 text-sm text-[#1E251A] placeholder-[#67755E] outline-none transition-all hover:border-[#8FA281] focus:border-[#7B8E6E] focus:bg-[#FAFDF4] focus:ring-2 focus:ring-[#A7B89A]/45 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:placeholder-[#7F8E76] dark:hover:border-[#A7B89A]/50 dark:focus:border-[#A7B89A] dark:focus:bg-[#161D14] dark:focus:ring-[#A7B89A]/25";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website}
          onChange={handleChange}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label
            htmlFor="name"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]"
          >
            Your Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxLength={100}
            disabled={loading}
            value={formData.name}
            onChange={handleChange}
            placeholder="Sifen Beyan"
            className={inputClass}
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="email"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={254}
            disabled={loading}
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="subject"
          className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]"
        >
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          maxLength={150}
          disabled={loading}
          value={formData.subject}
          onChange={handleChange}
          placeholder="Project inquiry, collaboration, or opportunity"
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="message"
          className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={5000}
          rows={5}
          disabled={loading}
          value={formData.message}
          onChange={handleChange}
          placeholder="Tell me about your project or idea..."
          className={`${inputClass} resize-none`}
        />
      </div>

      {feedback.message && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.success
              ? "border-[#A7B89A] bg-[#A7B89A]/30 text-[#1E251A] dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA]"
              : "border-red-600/30 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          {feedback.success ? (
            <CheckCircle2
              size={17}
              className="shrink-0 text-[#1E251A] dark:text-[#A7B89A]"
            />
          ) : (
            <AlertCircle
              size={17}
              className="shrink-0 text-red-700 dark:text-red-400"
            />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A7B89A] px-6 py-3.5 text-sm font-bold text-[#1E251A] shadow-[0_10px_24px_rgba(82,97,73,0.16)] transition-all hover:-translate-y-0.5 hover:bg-[#93A685] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B8E6E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 dark:text-[#11160F] dark:hover:bg-[#B8C7AC] dark:focus-visible:ring-[#A7B89A]"
      >
        {loading ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Sending...
          </>
        ) : (
          <>
            Send Message
            <Send size={17} />
          </>
        )}
      </button>
    </form>
  );
}
