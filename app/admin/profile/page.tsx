"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  CheckCircle,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";

import ThemeToggle from "@/app/components/ThemeToggle";

interface Profile {
  name: string;
  email: string;
  profileImage: string;
  profileImagePublicId: string;
  resumeUrl: string;
  resumePublicId: string;
}

export default function AdminProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const imageInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          cache: "no-store",
          credentials: "include",
        });

        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load profile.");
        }

        setProfile(data.profile);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [router]);

  async function uploadFile(
    event: ChangeEvent<HTMLInputElement>,
    type: "image" | "resume"
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (type === "image") {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(file.type)) {
        setError("Please select a JPG, PNG, or WebP image.");
        event.target.value = "";
        return;
      }

      if (file.size === 0 || file.size > 5 * 1024 * 1024) {
        setError("Your profile photo must not exceed 5 MB.");
        event.target.value = "";
        return;
      }
    }

    if (type === "resume") {
      if (
        file.type !== "application/pdf" ||
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        setError("Please select a PDF resume.");
        event.target.value = "";
        return;
      }

      if (file.size === 0 || file.size > 10 * 1024 * 1024) {
        setError("Your resume must not exceed 10 MB.");
        event.target.value = "";
        return;
      }
    }

    setUploading(type);

    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("file", file);

      const uploadResponse = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (uploadResponse.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const uploadData = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadData.success) {
        throw new Error(uploadData.message || "Upload failed.");
      }

      if (!uploadData.fileUrl || !uploadData.publicId) {
        throw new Error("The server did not return the file information.");
      }

      const updates =
        type === "image"
          ? {
              profileImage: uploadData.fileUrl,
              profileImagePublicId: uploadData.publicId,
            }
          : {
              resumeUrl: uploadData.fileUrl,
              resumePublicId: uploadData.publicId,
            };

      const saveResponse = await fetch("/api/admin/profile", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      if (saveResponse.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const saveData = await saveResponse.json();

      if (!saveResponse.ok || !saveData.success) {
        throw new Error(
          saveData.message || "File uploaded but profile could not be saved."
        );
      }

      setProfile((previous) =>
        previous ? { ...previous, ...updates } : previous
      );

      setSuccess(
        type === "image"
          ? "Profile photo uploaded and saved successfully!"
          : "Resume uploaded and saved successfully!"
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "File upload failed."
      );
    } finally {
      setUploading("");
      event.target.value = "";
    }
  }

  if (loading) {
    return (
      <main className="background-glow flex min-h-screen items-center justify-center bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
        <Loader2 className="animate-spin text-[#526149] dark:text-[#A7B89A]" size={32} />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="background-glow flex min-h-screen items-center justify-center bg-[#F4F8E9] p-6 text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
        <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">
          {error || "Profile could not be loaded."}
        </p>
      </main>
    );
  }

  return (
    <main className="background-glow min-h-screen bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
      <header className="border-b border-[#A7B89A]/45 bg-[#F4F8E9]/90 backdrop-blur-xl dark:border-[#A7B89A]/20 dark:bg-[#11160F]/88">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#45523D] transition hover:text-[#1E251A] dark:text-[#B9C6B1] dark:hover:text-[#A7B89A]"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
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

      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6">
        <div className="mb-10">
          <p className="mb-3 inline-flex items-center rounded-full bg-[#A7B89A]/45 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E251A] dark:border dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/15 dark:text-[#A7B89A]">
            Portfolio Management
          </p>

          <h1 className="text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA] md:text-4xl">
            Profile Settings
          </h1>

          <p className="mt-2 text-sm text-[#45523D] dark:text-[#B9C6B1] sm:text-base">
            Manage your public profile photo and professional resume.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-600/30 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#A7B89A] bg-[#A7B89A]/30 p-4 text-sm font-semibold text-[#1E251A] dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA]">
            <CheckCircle size={18} className="text-[#1E251A] dark:text-[#A7B89A]" />
            {success}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {/* Profile photo */}
          <section className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.08)] dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#A7B89A] p-3 text-[#1E251A] dark:text-[#11160F]">
                <Camera size={22} />
              </div>

              <div>
                <h2 className="font-bold text-[#1E251A] dark:text-[#EFF4EA]">Profile Photo</h2>
                <p className="text-xs text-[#526149] dark:text-[#97A68E]">
                  Your homepage portrait
                </p>
              </div>
            </div>

            <div className="mb-6 flex justify-center">
              <div className="flex h-48 w-48 items-center justify-center overflow-hidden rounded-full border-4 border-[#A7B89A] bg-[#E8EFE0] shadow-[0_10px_28px_rgba(82,97,73,0.14)] dark:border-[#A7B89A]/50 dark:bg-[#11160F]">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera size={52} className="text-[#526149] dark:text-[#A7B89A]" />
                )}
              </div>
            </div>

            <p className="mb-5 text-center text-sm text-[#45523D] dark:text-[#B9C6B1]">
              JPG, PNG, or WebP. Maximum size: 5 MB.
            </p>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => uploadFile(event, "image")}
              className="hidden"
            />

            <button
              onClick={() => imageInputRef.current?.click()}
              disabled={!!uploading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A7B89A] px-5 py-3 text-sm font-bold text-[#1E251A] transition hover:bg-[#93A685] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
            >
              {uploading === "image" ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Upload size={18} />
              )}

              {uploading === "image"
                ? "Uploading Photo..."
                : profile.profileImage
                  ? "Replace Photo"
                  : "Upload Photo"}
            </button>
          </section>

          {/* Resume */}
          <section className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-6 shadow-[0_8px_24px_rgba(82,97,73,0.08)] dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#A7B89A] p-3 text-[#1E251A] dark:text-[#11160F]">
                <FileText size={22} />
              </div>

              <div>
                <h2 className="font-bold text-[#1E251A] dark:text-[#EFF4EA]">Resume / CV</h2>
                <p className="text-xs text-[#526149] dark:text-[#97A68E]">
                  Your professional document
                </p>
              </div>
            </div>

            <div className="mb-6 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-[#A7B89A] bg-[#F4F8E9] p-5 dark:border-[#A7B89A]/40 dark:bg-[#11160F]">
              <FileText size={52} className="mb-4 text-[#45523D] dark:text-[#A7B89A]" />

              {profile.resumeUrl ? (
                <>
                  <p className="mb-3 text-sm font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                    Resume uploaded successfully
                  </p>

                  <a
                    href={`/api/profile/resume${
                      profile.resumePublicId
                        ? `?v=${encodeURIComponent(profile.resumePublicId)}`
                        : ""
                    }`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#A7B89A]/35 px-3.5 py-2 text-sm font-bold text-[#1E251A] transition hover:bg-[#A7B89A] dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A] dark:hover:text-[#11160F]"
                  >
                    View Resume
                    <ExternalLink size={15} />
                  </a>
                </>
              ) : (
                <>
                  <p className="font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                    No resume uploaded
                  </p>
                  <p className="mt-2 text-xs text-[#526149] dark:text-[#97A68E]">
                    Your PDF will appear here.
                  </p>
                </>
              )}
            </div>

            <p className="mb-5 text-center text-sm text-[#45523D] dark:text-[#B9C6B1]">
              PDF only. Maximum size: 10 MB.
            </p>

            <input
              ref={resumeInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => uploadFile(event, "resume")}
              className="hidden"
            />

            <button
              onClick={() => resumeInputRef.current?.click()}
              disabled={!!uploading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A7B89A] px-5 py-3 text-sm font-bold text-[#1E251A] transition hover:bg-[#93A685] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
            >
              {uploading === "resume" ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Upload size={18} />
              )}

              {uploading === "resume"
                ? "Uploading Resume..."
                : profile.resumeUrl
                  ? "Replace Resume"
                  : "Upload Resume"}
            </button>
          </section>
        </div>

        <div className="mt-8 rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-5 shadow-[0_8px_24px_rgba(82,97,73,0.06)] dark:border-[#A7B89A]/25 dark:bg-[#192117]">
          <h3 className="mb-2 font-bold text-[#1E251A] dark:text-[#EFF4EA]">Account Information</h3>

          <p className="text-sm text-[#45523D] dark:text-[#B9C6B1]">
            <span className="font-semibold text-[#1E251A] dark:text-[#EFF4EA]">Name:</span>{" "}
            {profile.name}
          </p>

          <p className="mt-1 text-sm text-[#45523D] dark:text-[#B9C6B1]">
            <span className="font-semibold text-[#1E251A] dark:text-[#EFF4EA]">Email:</span>{" "}
            {profile.email}
          </p>
        </div>
      </div>
    </main>
  );
}
