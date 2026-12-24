"use client";

import { useEffect, useRef, useState } from "react";

import {
  ArrowRight,
  Code2,
  ExternalLink,
  ImageOff,
  Maximize2,
  Star,
  X,
} from "lucide-react";

import { FaGithub } from "react-icons/fa";

interface Project {
  _id: string;
  title: string;
  description: string;
  technologies: string[];
  image: string;
  mobileImage?: string;
  secondaryImage?: string;
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

interface ProjectsResponse {
  success: boolean;
  projects: Project[];
}

export default function PublicProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await fetch("/api/projects");
        const data: ProjectsResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load projects.");
        }

        setProjects(data.projects || []);
      } catch (err) {
        console.error("Projects loading error:", err);
        setError("Unable to load projects. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  useEffect(() => {
    if (!selectedProject) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [selectedProject]);

  function openModal(project: Project, triggerElement: HTMLElement | null) {
    lastTriggerRef.current = triggerElement;
    setSelectedProject(project);
  }

  function markImageFailed(key: string) {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((skeleton) => (
          <div
            key={skeleton}
            className="flex h-[430px] animate-pulse flex-col overflow-hidden rounded-2xl border border-[#A7B89A]/50 bg-[#FAFDF4] motion-reduce:animate-none dark:border-[#A7B89A]/20 dark:bg-[#192117]"
          >
            <div className="aspect-video w-full bg-[#DCE5D4] dark:bg-[#222B1E]" />
            <div className="flex flex-1 flex-col p-6">
              <div className="mb-4 flex gap-2">
                <div className="h-6 w-16 rounded-md bg-[#DCE5D4] dark:bg-[#222B1E]" />
                <div className="h-6 w-20 rounded-md bg-[#DCE5D4] dark:bg-[#222B1E]" />
                <div className="h-6 w-14 rounded-md bg-[#DCE5D4] dark:bg-[#222B1E]" />
              </div>
              <div className="mb-3 h-6 w-3/4 rounded bg-[#DCE5D4] dark:bg-[#222B1E]" />
              <div className="mb-2 h-4 w-full rounded bg-[#DCE5D4] dark:bg-[#222B1E]" />
              <div className="mb-2 h-4 w-11/12 rounded bg-[#DCE5D4] dark:bg-[#222B1E]" />
              <div className="h-4 w-4/5 rounded bg-[#DCE5D4] dark:bg-[#222B1E]" />
              <div className="mt-auto border-t border-[#A7B89A]/35 pt-4 dark:border-[#A7B89A]/15">
                <div className="h-4 w-24 rounded bg-[#DCE5D4] dark:bg-[#222B1E]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-600/30 bg-red-50 px-5 py-4 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-[#A7B89A]/50 bg-[#FAFDF4] p-10 text-center dark:border-[#A7B89A]/25 dark:bg-[#192117]">
        <Code2 size={36} className="mx-auto mb-3 text-[#45523D] dark:text-[#A7B89A]" />
        <h3 className="mb-2 text-lg font-bold text-[#1E251A] dark:text-[#EFF4EA]">
          No Projects Yet
        </h3>
        <p className="text-sm text-[#45523D] dark:text-[#B9C6B1]">
          Published projects will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const visibleTechs = project.technologies.slice(0, 3);
          const remainingCount =
            project.technologies.length - visibleTechs.length;

          const primaryKey = `${project._id}-primary`;
          const secondarySrc = project.mobileImage || project.secondaryImage;
          const secondaryKey = `${project._id}-secondary`;
          const hasPrimary = Boolean(project.image && !failedImages[primaryKey]);
          const hasSecondary = Boolean(
            secondarySrc && !failedImages[secondaryKey]
          );

          return (
            <article
              key={project._id}
              className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] shadow-[0_8px_24px_rgba(82,97,73,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#8FA281] hover:shadow-[0_18px_40px_rgba(82,97,73,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)] dark:hover:border-[#A7B89A]/70"
            >
              {/* 1. 16:9 DEVICE-STYLE SCREENSHOT COMPOSITION */}
              <button
                type="button"
                onClick={(e) => openModal(project, e.currentTarget)}
                aria-label={`View screenshots and details for ${project.title}`}
                className="relative aspect-video w-full overflow-hidden border-b border-[#A7B89A]/45 bg-gradient-to-br from-[#92A584] via-[#A7B89A] to-[#C2D0B7] p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1E251A] dark:border-[#A7B89A]/20 dark:from-[#161D14] dark:via-[#212B1E] dark:to-[#2C3927] dark:focus-visible:outline-[#A7B89A]"
              >
                {/* Soft theme gradient glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[#F4F8E9]/35 blur-2xl dark:bg-[#A7B89A]/15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -left-10 size-36 rounded-full bg-[#F4F8E9]/25 blur-2xl dark:bg-[#A7B89A]/10"
                />

                {/* Top badges */}
                <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
                  {project.featured ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#1E251A]/15 bg-[#F4F8E9]/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E251A] backdrop-blur-md dark:border-[#A7B89A]/35 dark:bg-[#11160F]/85 dark:text-[#A7B89A]">
                      <Star size={10} className="fill-[#1E251A] dark:fill-[#A7B89A]" />
                      Featured
                    </span>
                  ) : (
                    <span />
                  )}

                  <span className="inline-flex items-center gap-1 rounded-full border border-[#1E251A]/15 bg-[#F4F8E9]/90 px-2 py-0.5 text-[10px] font-semibold text-[#1E251A] backdrop-blur-md transition-colors group-hover:bg-[#1E251A] group-hover:text-[#F4F8E9] motion-reduce:transition-none dark:border-[#A7B89A]/35 dark:bg-[#11160F]/85 dark:text-[#EFF4EA] dark:group-hover:bg-[#A7B89A] dark:group-hover:text-[#11160F]">
                    <Maximize2 size={10} />
                    Expand
                  </span>
                </div>

                {/* Device Mockup Stage */}
                <div className="relative flex h-full w-full items-center justify-center pt-5">
                  {hasSecondary ? (
                    <div className="relative flex h-full w-full items-center">
                      {/* Large slightly tilted desktop screenshot */}
                      <div className="relative z-10 h-[86%] w-[80%] -rotate-2 overflow-hidden rounded-xl border border-[#1E251A]/20 bg-[#1E251A] shadow-[0_18px_38px_rgba(30,37,26,0.32)] transition-transform duration-500 ease-out group-hover:rotate-0 motion-reduce:transform-none motion-reduce:transition-none dark:border-[#A7B89A]/25 dark:bg-[#11160F] dark:shadow-[0_18px_38px_rgba(0,0,0,0.65)]">
                        <div className="flex h-3.5 items-center gap-1 border-b border-[#F4F8E9]/10 bg-[#2A3324] px-2 dark:bg-[#1A2218]">
                          <span className="size-1.5 rounded-full bg-[#F4F8E9]/35" />
                          <span className="size-1.5 rounded-full bg-[#F4F8E9]/35" />
                          <span className="size-1.5 rounded-full bg-[#A7B89A]" />
                        </div>
                        {hasPrimary ? (
                          <img
                            src={project.image}
                            alt={`${project.title} desktop screenshot`}
                            onError={() => markImageFailed(primaryKey)}
                            className="h-[calc(100%-0.875rem)] w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-[calc(100%-0.875rem)] w-full flex-col items-center justify-center gap-1.5 bg-[#242C1F] text-[#F4F8E9]/80 dark:bg-[#141A12]">
                            <ImageOff size={22} className="text-[#A7B89A]" />
                            <span className="text-[10px] font-medium">
                              Desktop preview
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Overlapping smaller mobile / login screenshot on the right */}
                      <div className="absolute bottom-1 right-1 z-20 h-[78%] w-[28%] rotate-3 overflow-hidden rounded-xl border border-[#F4F8E9]/45 bg-[#1E251A] shadow-[0_16px_36px_rgba(30,37,26,0.42)] transition-transform duration-500 ease-out group-hover:rotate-0 motion-reduce:transform-none motion-reduce:transition-none dark:border-[#A7B89A]/40 dark:bg-[#11160F] dark:shadow-[0_16px_36px_rgba(0,0,0,0.75)]">
                        <div className="flex h-2.5 items-center justify-center border-b border-[#F4F8E9]/10 bg-[#2A3324] dark:bg-[#1A2218]">
                          <span className="h-0.5 w-4 rounded-full bg-[#F4F8E9]/35" />
                        </div>
                        <img
                          src={secondarySrc}
                          alt={`${project.title} mobile screenshot`}
                          onError={() => markImageFailed(secondaryKey)}
                          className="h-[calc(100%-0.625rem)] w-full object-cover object-top"
                        />
                      </div>
                    </div>
                  ) : (
                    /* Centered single screenshot */
                    <div className="relative h-[90%] w-[82%] -rotate-1 overflow-hidden rounded-xl border border-[#1E251A]/20 bg-[#1E251A] shadow-[0_18px_40px_rgba(30,37,26,0.34)] transition-transform duration-500 ease-out group-hover:rotate-0 motion-reduce:transform-none motion-reduce:transition-none dark:border-[#A7B89A]/25 dark:bg-[#11160F] dark:shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
                      <div className="flex h-3.5 items-center gap-1 border-b border-[#F4F8E9]/10 bg-[#2A3324] px-2.5 dark:bg-[#1A2218]">
                        <span className="size-1.5 rounded-full bg-[#F4F8E9]/35" />
                        <span className="size-1.5 rounded-full bg-[#F4F8E9]/35" />
                        <span className="size-1.5 rounded-full bg-[#A7B89A]" />
                      </div>
                      {hasPrimary ? (
                        <img
                          src={project.image}
                          alt={`${project.title} screenshot`}
                          onError={() => markImageFailed(primaryKey)}
                          className="h-[calc(100%-0.875rem)] w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-[calc(100%-0.875rem)] w-full flex-col items-center justify-center gap-2 bg-[#242C1F] text-[#F4F8E9]/85 dark:bg-[#141A12]">
                          <Code2 size={30} className="text-[#A7B89A]" />
                          <span className="text-[11px] font-medium">
                            Screenshot pending
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </button>

              {/* CARD BODY */}
              <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
                {/* 2. UP TO 3 TECH TAGS + "+N more" */}
                <div className="mb-3.5 flex flex-wrap items-center gap-1.5">
                  {visibleTechs.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#A7B89A]/60 bg-[#A7B89A]/25 px-2 py-0.5 text-[11px] font-semibold text-[#1E251A] dark:border-[#A7B89A]/30 dark:bg-[#11160F]/90 dark:text-[#DCE6D4]"
                    >
                      {tech}
                    </span>
                  ))}

                  {remainingCount > 0 && (
                    <span className="rounded-md border border-[#A7B89A]/45 bg-[#F4F8E9] px-2 py-0.5 text-[11px] font-semibold text-[#45523D] dark:border-[#A7B89A]/25 dark:bg-[#11160F]/60 dark:text-[#97A68E]">
                      +{remainingCount} more
                    </span>
                  )}
                </div>

                {/* 3. PROJECT TITLE */}
                <h3 className="mb-2.5 line-clamp-2 break-words text-lg font-bold leading-snug text-[#1E251A] transition-colors group-hover:text-[#45523D] motion-reduce:transition-none dark:text-[#EFF4EA] dark:group-hover:text-[#A7B89A]">
                  {project.title}
                </h3>

                {/* 4. DESCRIPTION LIMITED TO 3 LINES WITH ELLIPSIS */}
                <div className="mb-5 flex-1">
                  <p className="line-clamp-3 max-h-[4.5rem] overflow-hidden text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1]">
                    {project.description}
                  </p>
                </div>

                {/* 5. DIVIDER + "View details" LEFT + GITHUB & LIVE DEMO ICONS RIGHT */}
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#A7B89A]/40 pt-4 dark:border-[#A7B89A]/20">
                  <button
                    type="button"
                    onClick={(e) => openModal(project, e.currentTarget)}
                    className="inline-flex items-center gap-1.5 rounded-md py-1 text-xs font-bold tracking-wide text-[#1E251A] transition-colors hover:text-[#45523D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] motion-reduce:transition-none dark:text-[#A7B89A] dark:hover:text-[#EFF4EA] dark:focus-visible:outline-[#A7B89A]"
                  >
                    <span>View details</span>
                    <ArrowRight
                      size={14}
                      className="text-[#5C704F] transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none dark:text-[#A7B89A]"
                    />
                  </button>

                  <div className="flex items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} GitHub repository`}
                        title="GitHub Repository"
                        className="rounded-lg border border-[#A7B89A]/60 bg-[#F4F8E9] p-2 text-[#1E251A] transition-colors hover:border-[#8FA281] hover:bg-[#A7B89A]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] motion-reduce:transition-none dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:hover:border-[#A7B89A] dark:hover:text-[#A7B89A] dark:focus-visible:outline-[#A7B89A]"
                      >
                        <FaGithub size={15} />
                      </a>
                    )}

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live demo`}
                        title="Live Demo"
                        className="rounded-lg border border-[#A7B89A]/60 bg-[#F4F8E9] p-2 text-[#1E251A] transition-colors hover:border-[#8FA281] hover:bg-[#A7B89A]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] motion-reduce:transition-none dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:hover:border-[#A7B89A] dark:hover:text-[#A7B89A] dark:focus-visible:outline-[#A7B89A]"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* EXPANDED DETAILS MODAL */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E251A]/70 p-4 backdrop-blur-sm dark:bg-black/75 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#A7B89A] bg-[#F4F8E9] shadow-[0_24px_80px_rgba(30,37,26,0.38)] dark:border-[#A7B89A]/35 dark:bg-[#192117] dark:shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
              className="absolute right-4 top-4 z-20 flex size-9 items-center justify-center rounded-full border border-[#1E251A]/15 bg-[#F4F8E9]/90 text-[#1E251A] backdrop-blur-md transition-colors hover:bg-[#A7B89A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] motion-reduce:transition-none dark:border-[#A7B89A]/35 dark:bg-[#11160F]/90 dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A] dark:hover:text-[#11160F] dark:focus-visible:outline-[#A7B89A]"
            >
              <X size={18} />
            </button>

            {/* Modal Screenshot(s) */}
            <div className="border-b border-[#A7B89A]/50 bg-gradient-to-br from-[#92A584] via-[#A7B89A] to-[#C2D0B7] p-5 dark:border-[#A7B89A]/25 dark:from-[#161D14] dark:via-[#212B1E] dark:to-[#2C3927] sm:p-7">
              {selectedProject.mobileImage || selectedProject.secondaryImage ? (
                <div className="grid items-center gap-4 sm:grid-cols-[1.6fr_0.7fr]">
                  <div className="overflow-hidden rounded-xl border border-[#1E251A]/20 bg-[#1E251A] shadow-xl dark:border-[#A7B89A]/25 dark:bg-[#11160F]">
                    {selectedProject.image &&
                    !failedImages[`${selectedProject._id}-primary`] ? (
                      <img
                        src={selectedProject.image}
                        alt={`${selectedProject.title} desktop screenshot`}
                        className="aspect-video w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex aspect-video w-full items-center justify-center bg-[#242C1F] dark:bg-[#141A12]">
                        <Code2 size={48} className="text-[#A7B89A]" />
                      </div>
                    )}
                  </div>

                  <div className="mx-auto w-44 overflow-hidden rounded-xl border border-[#F4F8E9]/45 bg-[#1E251A] shadow-xl dark:border-[#A7B89A]/35 dark:bg-[#11160F] sm:w-full">
                    <img
                      src={
                        selectedProject.mobileImage ||
                        selectedProject.secondaryImage
                      }
                      alt={`${selectedProject.title} mobile screenshot`}
                      className="aspect-[9/16] w-full object-cover object-top"
                    />
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-[#1E251A]/20 bg-[#1E251A] shadow-xl dark:border-[#A7B89A]/25 dark:bg-[#11160F]">
                  {selectedProject.image &&
                  !failedImages[`${selectedProject._id}-primary`] ? (
                    <img
                      src={selectedProject.image}
                      alt={`${selectedProject.title} screenshot`}
                      className="aspect-video w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-[#242C1F] text-[#F4F8E9]/85 dark:bg-[#141A12]">
                      <Code2 size={54} className="text-[#A7B89A]" />
                      <span className="text-xs font-medium">
                        No screenshot uploaded yet
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Content */}
            <div className="p-6 sm:p-8">
              {selectedProject.featured && (
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#A7B89A] bg-[#A7B89A]/35 px-3 py-1 text-xs font-bold text-[#1E251A] dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/20 dark:text-[#A7B89A]">
                  <Star size={12} className="fill-[#1E251A] dark:fill-[#A7B89A]" />
                  Featured Project
                </span>
              )}

              <h3
                id="project-modal-title"
                className="mb-4 text-2xl font-bold text-[#1E251A] dark:text-[#EFF4EA] sm:text-3xl"
              >
                {selectedProject.title}
              </h3>

              <p className="mb-6 whitespace-pre-line text-sm leading-7 text-[#45523D] dark:text-[#B9C6B1] sm:text-base">
                {selectedProject.description}
              </p>

              <div className="mb-7">
                <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#526149] dark:text-[#97A68E]">
                  Technologies
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-[#A7B89A]/60 bg-[#A7B89A]/25 px-3 py-1.5 text-xs font-semibold text-[#1E251A] dark:border-[#A7B89A]/30 dark:bg-[#11160F] dark:text-[#DCE6D4]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {(selectedProject.githubUrl || selectedProject.liveUrl) && (
                <div className="flex flex-wrap gap-3 border-t border-[#A7B89A]/40 pt-5 dark:border-[#A7B89A]/20">
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#A7B89A] bg-[#FAFDF4] px-5 py-2.5 text-sm font-bold text-[#1E251A] transition-colors hover:bg-[#A7B89A]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] motion-reduce:transition-none dark:border-[#A7B89A]/35 dark:bg-[#11160F] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20 dark:focus-visible:outline-[#A7B89A]"
                    >
                      <FaGithub size={17} />
                      GitHub Repository
                    </a>
                  )}

                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#A7B89A] px-5 py-2.5 text-sm font-bold text-[#1E251A] transition-colors hover:bg-[#93A685] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] motion-reduce:transition-none dark:text-[#11160F] dark:hover:bg-[#B8C7AC] dark:focus-visible:outline-[#A7B89A]"
                    >
                      <ExternalLink size={16} />
                      Live Demo
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
