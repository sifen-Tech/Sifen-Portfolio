"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";

import { FaGithub } from "react-icons/fa";

import ThemeToggle from "@/app/components/ThemeToggle";

interface Project {
  _id: string;
  title: string;
  description: string;
  technologies: string[];
  image: string;
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  isPublished: boolean;
  order: number;
}

interface ProjectForm {
  title: string;
  description: string;
  technologies: string;
  image: string;
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  isPublished: boolean;
  order: number;
}

const emptyForm: ProjectForm = {
  title: "",
  description: "",
  technologies: "",
  image: "",
  githubUrl: "",
  liveUrl: "",
  featured: false,
  isPublished: true,
  order: 0,
};

const inputClass =
  "w-full rounded-xl border border-[#A7B89A]/60 bg-[#F4F8E9] px-4 py-3 text-sm text-[#1E251A] placeholder-[#67755E] outline-none transition-all focus:border-[#7B8E6E] focus:bg-[#FAFDF4] focus:ring-2 focus:ring-[#A7B89A]/45 dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:placeholder-[#7F8E76] dark:focus:border-[#A7B89A] dark:focus:bg-[#161D14] dark:focus:ring-[#A7B89A]/25";

export default function AdminProjectsPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<ProjectForm>(emptyForm);

  const [imagePreview, setImagePreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProjects = useCallback(async () => {
    const response = await fetch("/api/admin/projects", {
      method: "GET",
      credentials: "include",
    });

    if (response.status === 401) {
      router.replace("/admin/login");
      return null;
    }

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load projects.");
    }

    return (data.projects || []) as Project[];
  }, [router]);

  useEffect(() => {
    let active = true;

    loadProjects()
      .then((loaded) => {
        if (active && loaded) setProjects(loaded);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadProjects]);

  const fetchProjects = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const loaded = await loadProjects();
      if (loaded) setProjects(loaded);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setRefreshing(false);
    }
  }, [loadProjects]);

  // Reset form
  const resetForm = () => {
    setForm(emptyForm);
    setImagePreview("");
    setEditingId(null);
    setShowForm(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Open form for editing
  const handleEdit = (project: Project) => {
    setEditingId(project._id);

    setForm({
      title: project.title,
      description: project.description,
      technologies: project.technologies.join(", "),
      image: project.image || "",
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
      featured: project.featured,
      isPublished: project.isPublished,
      order: project.order,
    });

    setImagePreview(project.image || "");
    setShowForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Upload project image to Cloudinary
  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG, and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError("Image must be between 1 byte and 5 MB.");
      event.target.value = "";
      return;
    }

    const previousImage = form.image;
    const localPreview = URL.createObjectURL(file);

    setImagePreview(localPreview);
    setUploadingImage(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("type", "image");
      formData.append("file", file);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Image upload failed.");
      }

      if (!data.fileUrl) {
        throw new Error("The server did not return an image URL.");
      }

      setForm((previous) => ({
        ...previous,
        image: data.fileUrl,
      }));

      setImagePreview(data.fileUrl || data.imageUrl || "");
      setSuccess("Image uploaded successfully!");
    } catch (err) {
      setImagePreview(previousImage);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload image."
      );
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploadingImage(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Remove selected project image
  const handleRemoveImage = () => {
    setForm((previous) => ({
      ...previous,
      image: "",
    }));

    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Create or update project
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (uploadingImage) {
      setError("Please wait for the image upload to finish.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      technologies: form.technologies
        .split(",")
        .map((technology) => technology.trim())
        .filter(Boolean),
      order: Number(form.order),
    };

    try {
      const response = await fetch(
        editingId
          ? `/api/admin/projects?id=${editingId}`
          : "/api/admin/projects",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save project.");
      }

      setSuccess(
        editingId
          ? "Project updated successfully."
          : "Project created successfully."
      );

      resetForm();
      await fetchProjects();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete project permanently
  const handleDelete = async (projectId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this project?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/projects?id=${projectId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete project.");
      }

      setSuccess("Project deleted successfully.");
      await fetchProjects();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  };

  // Publish or unpublish project
  const handleTogglePublish = async (project: Project) => {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/admin/projects?id=${project._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            isPublished: !project.isPublished,
          }),
        }
      );

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update project.");
      }

      setSuccess(
        project.isPublished
          ? "Project unpublished."
          : "Project published."
      );

      await fetchProjects();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }
  };

  return (
    <main className="background-glow min-h-screen bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
      {/* Top Admin Navbar */}
      <header className="border-b border-[#A7B89A]/45 bg-[#F4F8E9]/90 backdrop-blur-xl dark:border-[#A7B89A]/20 dark:bg-[#11160F]/88">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#45523D] transition hover:text-[#1E251A] dark:text-[#B9C6B1] dark:hover:text-[#A7B89A]"
          >
            <ArrowLeft size={16} />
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

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-3 inline-flex items-center rounded-full bg-[#A7B89A]/45 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E251A] dark:border dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/15 dark:text-[#A7B89A]">
              Portfolio Management
            </p>

            <h1 className="text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA] sm:text-4xl">
              Project Management
            </h1>

            <p className="mt-2 text-sm text-[#45523D] dark:text-[#B9C6B1] sm:text-base">
              Create, edit, publish, and manage your portfolio projects.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setForm(emptyForm);
                setImagePreview("");
                setEditingId(null);
                setShowForm(true);
                setError("");
                setSuccess("");
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#A7B89A] px-5 py-3 text-sm font-bold text-[#1E251A] shadow-[0_10px_24px_rgba(82,97,73,0.16)] transition hover:bg-[#93A685] dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Add Project"}
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-600/30 bg-red-50 p-4 text-sm font-medium text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-[#A7B89A] bg-[#A7B89A]/30 p-4 text-sm font-semibold text-[#1E251A] dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA]">
            {success}
          </div>
        )}

        {/* Project Form */}
        {showForm && (
          <section className="mb-10 rounded-3xl border border-[#A7B89A]/60 bg-[#FAFDF4] p-6 shadow-[0_16px_40px_rgba(82,97,73,0.12)] dark:border-[#A7B89A]/30 dark:bg-[#192117] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)] sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
              {editingId ? "Edit Project" : "Create New Project"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Project Title */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]">
                  Project Title *
                </label>

                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Enter project title"
                  className={inputClass}
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]">
                  Description *
                </label>

                <textarea
                  required
                  maxLength={2000}
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe your project..."
                  className={inputClass}
                />
              </div>

              {/* Technologies */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]">
                  Technologies *
                </label>

                <input
                  required
                  value={form.technologies}
                  onChange={(e) =>
                    setForm({ ...form, technologies: e.target.value })
                  }
                  placeholder="React, TypeScript, MongoDB"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#526149] dark:text-[#97A68E]">
                  Separate technologies using commas.
                </p>
              </div>

              {/* Project Image Upload */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]">
                  <ImageIcon size={16} />
                  Project Screenshot
                </label>

                <div className="space-y-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="block w-full rounded-xl border border-[#A7B89A]/60 bg-[#F4F8E9] p-3 text-sm text-[#45523D] file:mr-4 file:rounded-lg file:border-0 file:bg-[#A7B89A] file:px-4 file:py-2 file:font-bold file:text-[#1E251A] hover:file:bg-[#93A685] dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:text-[#B9C6B1] dark:file:text-[#11160F] dark:hover:file:bg-[#B8C7AC]"
                  />

                  <p className="text-xs text-[#526149] dark:text-[#97A68E]">
                    Supported formats: JPG, PNG, WebP. Maximum size: 5 MB.
                  </p>

                  {uploadingImage && (
                    <div className="rounded-xl border border-[#A7B89A] bg-[#A7B89A]/25 p-4 dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/15">
                      <div className="mb-2 flex items-center justify-between text-sm font-medium text-[#1E251A] dark:text-[#EFF4EA]">
                        <span>Uploading image to Cloudinary...</span>
                        <span className="text-[#45523D] dark:text-[#B9C6B1]">Please wait</span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#DCE5D4] dark:bg-[#11160F]">
                        <div className="h-full w-2/3 animate-pulse rounded-full bg-[#A7B89A]" />
                      </div>
                    </div>
                  )}

                  {imagePreview ? (
                    <div className="max-w-md space-y-3">
                      <p className="text-sm font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                        Image Preview
                      </p>

                      <img
                        src={imagePreview}
                        alt="Project preview"
                        className="h-52 w-full rounded-xl border border-[#A7B89A]/60 bg-[#E8EFE0] object-cover dark:border-[#A7B89A]/30 dark:bg-[#11160F]"
                      />

                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        disabled={uploadingImage}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 transition hover:text-red-900 disabled:opacity-50 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <Trash2 size={15} />
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-40 max-w-md flex-col items-center justify-center rounded-xl border border-dashed border-[#A7B89A] bg-[#F4F8E9] text-[#526149] dark:border-[#A7B89A]/35 dark:bg-[#11160F] dark:text-[#97A68E]">
                      <ImageIcon size={32} />
                      <p className="mt-2 text-sm font-medium">
                        No project image selected
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* GitHub and Live URL */}
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]">
                    GitHub Repository URL
                  </label>

                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) =>
                      setForm({ ...form, githubUrl: e.target.value })
                    }
                    placeholder="https://github.com/username/repository"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]">
                    Live Demo URL
                  </label>

                  <input
                    type="url"
                    value={form.liveUrl}
                    onChange={(e) =>
                      setForm({ ...form, liveUrl: e.target.value })
                    }
                    placeholder="https://example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Display Order */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#45523D] dark:text-[#B9C6B1]">
                  Display Order
                </label>

                <input
                  type="number"
                  min={0}
                  step={1}
                  value={form.order}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      order: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>

              {/* Project Options */}
              <div className="flex flex-wrap gap-6">
                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#1E251A] dark:text-[#EFF4EA]">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        featured: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#5C704F] dark:accent-[#A7B89A]"
                  />
                  Featured Project
                </label>

                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#1E251A] dark:text-[#EFF4EA]">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        isPublished: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#5C704F] dark:accent-[#A7B89A]"
                  />
                  Published
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex flex-wrap gap-3 pt-3">
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="rounded-xl bg-[#A7B89A] px-6 py-3 text-sm font-bold text-[#1E251A] transition hover:bg-[#93A685] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#11160F] dark:hover:bg-[#B8C7AC]"
                >
                  {saving
                    ? "Saving..."
                    : uploadingImage
                      ? "Uploading Image..."
                      : editingId
                        ? "Update Project"
                        : "Create Project"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving || uploadingImage}
                  className="rounded-xl border border-[#A7B89A] bg-[#F4F8E9] px-6 py-3 text-sm font-semibold text-[#1E251A] transition hover:bg-[#A7B89A]/25 disabled:opacity-50 dark:border-[#A7B89A]/35 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-5 shadow-[0_8px_24px_rgba(82,97,73,0.06)] dark:border-[#A7B89A]/25 dark:bg-[#192117]">
            <div className="mb-3 inline-flex rounded-xl bg-[#A7B89A] p-2.5 text-[#1E251A] dark:text-[#11160F]">
              <FolderKanban size={20} />
            </div>
            <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">Total Projects</p>
            <p className="mt-1 text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
              {projects.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-5 shadow-[0_8px_24px_rgba(82,97,73,0.06)] dark:border-[#A7B89A]/25 dark:bg-[#192117]">
            <div className="mb-3 inline-flex rounded-xl bg-[#A7B89A] p-2.5 text-[#1E251A] dark:text-[#11160F]">
              <Globe size={20} />
            </div>
            <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">
              Published Projects
            </p>
            <p className="mt-1 text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
              {projects.filter((project) => project.isPublished).length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-5 shadow-[0_8px_24px_rgba(82,97,73,0.06)] dark:border-[#A7B89A]/25 dark:bg-[#192117]">
            <div className="mb-3 inline-flex rounded-xl bg-[#A7B89A] p-2.5 text-[#1E251A] dark:text-[#11160F]">
              <Star size={20} />
            </div>
            <p className="text-sm font-medium text-[#45523D] dark:text-[#B9C6B1]">
              Featured Projects
            </p>
            <p className="mt-1 text-3xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
              {projects.filter((project) => project.featured).length}
            </p>
          </div>
        </div>

        {/* Project List */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">All Projects</h2>

            <button
              type="button"
              onClick={fetchProjects}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-[#A7B89A] bg-[#FAFDF4] px-4 py-2 text-sm font-semibold text-[#1E251A] transition hover:bg-[#A7B89A]/30 disabled:opacity-50 dark:border-[#A7B89A]/35 dark:bg-[#192117] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-12 text-center text-sm font-medium text-[#45523D] dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:text-[#B9C6B1]">
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-12 text-center dark:border-[#A7B89A]/25 dark:bg-[#192117]">
              <FolderKanban
                size={40}
                className="mx-auto mb-4 text-[#526149] dark:text-[#A7B89A]"
              />

              <h3 className="mb-2 text-lg font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                No projects found
              </h3>

              <p className="text-sm text-[#45523D] dark:text-[#B9C6B1]">
                Add your first project to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => (
                <article
                  key={project._id}
                  className="rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-5 shadow-[0_8px_24px_rgba(82,97,73,0.06)] transition hover:border-[#8FA281] dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:hover:border-[#A7B89A]/60 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row">
                    {/* Project Image */}
                    {project.image && (
                      <div className="w-full shrink-0 md:w-56">
                        <img
                          src={project.image}
                          alt={project.title}
                          className="h-40 w-full rounded-xl border border-[#A7B89A]/45 bg-[#E8EFE0] object-cover dark:border-[#A7B89A]/25 dark:bg-[#11160F]"
                        />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                          {project.title}
                        </h3>

                        {project.featured && (
                          <span className="rounded-full border border-amber-400/50 bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-500/35 dark:bg-amber-950/50 dark:text-amber-300">
                            Featured
                          </span>
                        )}

                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                            project.isPublished
                              ? "border border-[#A7B89A] bg-[#A7B89A]/35 text-[#1E251A] dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/20 dark:text-[#A7B89A]"
                              : "border border-[#A7B89A]/40 bg-[#E8EFE0] text-[#526149] dark:border-[#A7B89A]/20 dark:bg-[#11160F] dark:text-[#97A68E]"
                          }`}
                        >
                          {project.isPublished
                            ? "Published"
                            : "Unpublished"}
                        </span>
                      </div>

                      <p className="mb-4 text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1]">
                        {project.description}
                      </p>

                      <div className="mb-4 flex flex-wrap gap-2">
                        {project.technologies.map(
                          (technology, index) => (
                            <span
                              key={`${technology}-${index}`}
                              className="rounded-lg border border-[#A7B89A]/60 bg-[#A7B89A]/25 px-3 py-1 text-xs font-semibold text-[#1E251A] dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:text-[#DCE6D4]"
                            >
                              {technology}
                            </span>
                          )
                        )}
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#45523D] dark:text-[#B9C6B1]">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-[#1E251A] dark:hover:text-[#A7B89A]"
                          >
                            <FaGithub size={14} />
                            GitHub
                          </a>
                        )}

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-[#1E251A] dark:hover:text-[#A7B89A]"
                          >
                            <Globe size={14} />
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Project Actions */}
                    <div className="flex flex-wrap items-start gap-2 md:flex-col">
                      <button
                        type="button"
                        onClick={() => handleEdit(project)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#A7B89A] bg-[#F4F8E9] px-4 py-2 text-sm font-semibold text-[#1E251A] transition hover:bg-[#A7B89A]/35 dark:border-[#A7B89A]/35 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePublish(project)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#A7B89A] bg-[#F4F8E9] px-4 py-2 text-sm font-semibold text-[#1E251A] transition hover:bg-[#A7B89A]/35 dark:border-[#A7B89A]/35 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20"
                      >
                        {project.isPublished ? (
                          <EyeOff size={15} />
                        ) : (
                          <Eye size={15} />
                        )}

                        {project.isPublished
                          ? "Unpublish"
                          : "Publish"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(project._id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-600/25 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800 transition hover:bg-red-100 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
