"use client";

import { useEffect, useRef, useState } from "react";

import {
  ArrowRight,
  Code2,
  ExternalLink,
  Star,
  X,
} from "lucide-react";

import { FaGithub } from "react-icons/fa";

import ProjectDevicePreview from "./ProjectDevicePreview";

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

const MOBILE_PREVIEW_MAP: Array<{ match: RegExp; src: string }> = [
  {
    match: /(astumsj|astu\s*msj|bmsfrontend)/i,
    src: "/projects/astu-msj-mobile.jpg",
  },
  {
    match: /(safe\s*link|safelink|gbv-hackathon)/i,
    src: "/projects/safelink-mobile.jpg",
  },
  {
    match: /(blog\s*app|blog-app)/i,
    src: "/projects/blog-app-mobile.jpg",
  },
];

function resolveMobilePreview(project: Project): {
  src?: string;
  isFramed: boolean;
} {
  if (project.mobileImage || project.secondaryImage) {
    return {
      src: project.mobileImage || project.secondaryImage,
      isFramed: false,
    };
  }

  const haystack = `${project.title} ${project.liveUrl ?? ""} ${
    project.githubUrl ?? ""
  }`;
  const matched = MOBILE_PREVIEW_MAP.find((entry) => entry.match.test(haystack));
  return matched ? { src: matched.src, isFramed: true } : { isFramed: false };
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
            <div className="aspect-[16/10] w-full bg-[#DCE5D4] dark:bg-[#222B1E]" />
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
              <div className="mt-auto flex items-center justify-between border-t border-[#A7B89A]/35 pt-4 dark:border-[#A7B89A]/15">
                <div className="h-4 w-24 rounded bg-[#DCE5D4] dark:bg-[#222B1E]" />
                <div className="h-3 w-20 rounded bg-[#DCE5D4] dark:bg-[#222B1E]" />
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
        <Code2
          size={36}
          className="mx-auto mb-3 text-[#45523D] dark:text-[#A7B89A]"
        />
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
          const mobilePreview = resolveMobilePreview(project);
          const secondaryKey = `${project._id}-secondary`;

          return (
            <button
              key={project._id}
              type="button"
              onClick={(e) => openModal(project, e.currentTarget)}
              aria-label={`View details for ${project.title}`}
              className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] text-left shadow-[0_8px_24px_rgba(82,97,73,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#8FA281] hover:shadow-[0_18px_40px_rgba(82,97,73,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E251A] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-[#A7B89A]/20 dark:bg-[#192117] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)] dark:hover:border-[#A7B89A]/60 dark:focus-visible:outline-[#A7B89A]"
            >
              {/* 1. REALISTIC LAPTOP + SMARTPHONE PREVIEW */}
              <ProjectDevicePreview
                title={project.title}
                desktopImage={project.image}
                mobileImage={mobilePreview.src}
                isFramedMobile={mobilePreview.isFramed}
                hasDesktopError={Boolean(failedImages[primaryKey])}
                hasMobileError={Boolean(failedImages[secondaryKey])}
                onDesktopError={() => markImageFailed(primaryKey)}
                onMobileError={() => markImageFailed(secondaryKey)}
              />

              {/* 2. CARD BODY */}
              <div className="flex min-w-0 flex-1 flex-col p-6">
                {/* Tech Pills + "+N more" */}
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {visibleTechs.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#A7B89A]/60 bg-[#A7B89A]/25 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1E251A] dark:border-[#A7B89A]/25 dark:bg-[#11160F]/90 dark:text-[#DCE6D4]"
                    >
                      {tech}
                    </span>
                  ))}

                  {remainingCount > 0 && (
                    <span className="font-mono text-xs font-medium text-[#526149] dark:text-[#97A68E]">
                      +{remainingCount} more
                    </span>
                  )}
                </div>

                {/* Project Title */}
                <h3 className="mb-2.5 line-clamp-2 break-words text-xl font-bold leading-snug text-[#1E251A] transition-colors group-hover:text-[#45523D] motion-reduce:transition-none dark:text-[#EFF4EA] dark:group-hover:text-[#A7B89A]">
                  {project.title}
                </h3>

                {/* Description (3 lines clamped) */}
                <div className="mb-6 flex-1">
                  <p className="line-clamp-3 text-sm leading-6 text-[#45523D] dark:text-[#97A68E]">
                    {project.description}
                  </p>
                </div>

                {/* Footer Divider + VIEW DETAILS & Click to expand */}
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#A7B89A]/35 pt-4 dark:border-[#A7B89A]/15">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#45523D] transition-colors group-hover:text-[#1E251A] motion-reduce:transition-none dark:text-[#A7B89A] dark:group-hover:text-[#EFF4EA]">
                    <span>VIEW DETAILS</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                    />
                  </span>

                  <span className="font-mono text-xs text-[#67755E] dark:text-[#7F8E76]">
                    Click to expand
                  </span>
                </div>
              </div>
            </button>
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
              {(() => {
                const modalMobile = resolveMobilePreview(selectedProject);

                return modalMobile.src ? (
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

                    <div
                      className={`mx-auto w-44 overflow-hidden shadow-xl sm:w-full ${
                        modalMobile.isFramed
                          ? "rounded-[24px] bg-[#0B0E0B]"
                          : "rounded-xl border border-[#F4F8E9]/45 bg-[#1E251A] dark:border-[#A7B89A]/35 dark:bg-[#11160F]"
                      }`}
                    >
                      <img
                        src={modalMobile.src}
                        alt={`${selectedProject.title} mobile screenshot`}
                        className={
                          modalMobile.isFramed
                            ? "aspect-[9/17.6] w-full scale-[1.035] object-cover object-center"
                            : "aspect-[9/16] w-full object-cover object-top"
                        }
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
                );
              })()}
            </div>

            {/* Modal Content */}
            <div className="p-6 sm:p-8">
              {selectedProject.featured && (
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#A7B89A] bg-[#A7B89A]/35 px-3 py-1 text-xs font-bold text-[#1E251A] dark:border-[#A7B89A]/40 dark:bg-[#A7B89A]/20 dark:text-[#A7B89A]">
                  <Star
                    size={12}
                    className="fill-[#1E251A] dark:fill-[#A7B89A]"
                  />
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
