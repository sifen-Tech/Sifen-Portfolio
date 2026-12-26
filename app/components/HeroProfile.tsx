"use client";

import { useEffect, useRef, useState } from "react";

import {
  ArrowDown,
  ArrowRight,
  Code2,
  Download,
  Mail,
  ShieldCheck,
} from "lucide-react";

interface Profile {
  profileImage?: string;
  resumeUrl?: string;
}

export default function HeroProfile() {
  const [profile, setProfile] = useState<Profile>({});
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/profile", { cache: "no-store" });
        if (!response.ok) return;

        const data = await response.json();
        setProfile(data.profile ?? data);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      }
    };

    fetchProfile();
  }, []);

  const imageSrc = profile.profileImage || "/profile.jpg";
  const showFallbackIcon = failedSrc === imageSrc;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailedSrc(imageSrc);
    }
  }, [imageSrc]);

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100vh-76px)] scroll-mt-20 items-center overflow-hidden px-5 py-14 sm:px-6 lg:py-20"
    >
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute left-1/4 top-1/2 -z-0 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A7B89A]/30 blur-[130px] dark:bg-[#A7B89A]/12" />
      <div className="pointer-events-none absolute right-1/4 top-1/3 -z-0 h-[340px] w-[340px] rounded-full bg-[#A7B89A]/20 blur-[120px] dark:bg-[#A7B89A]/10" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* LEFT SIDE: PHOTO CARD & NAME */}
        <div className="animate-fade-up flex min-w-0 flex-col items-center text-center lg:col-span-5">
          <div className="relative w-full max-w-sm rounded-3xl border border-[#8A9C7D]/60 bg-[#A7B89A] p-5 text-[#1E251A] shadow-[0_24px_60px_rgba(82,97,73,0.22)] dark:border-[#A7B89A]/25 dark:bg-[#1E261B] dark:text-[#EFF4EA] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)] min-[380px]:p-7 sm:p-9">
            {/* Subtle top accent line */}
            <div className="pointer-events-none absolute inset-x-10 top-0 h-0.5 rounded-full bg-gradient-to-r from-transparent via-[#F4F8E9]/80 to-transparent dark:via-[#A7B89A]/60" />

            {/* Circular profile image with glow frame */}
            <div className="relative mx-auto mb-6 flex items-center justify-center">
              <div className="animate-soft-glow absolute size-[200px] rounded-full bg-[#F4F8E9]/45 blur-2xl dark:bg-[#A7B89A]/20 min-[380px]:size-[220px] sm:size-[265px]" />

              <div className="relative rounded-full bg-gradient-to-br from-[#F4F8E9] via-[#E5ECE0] to-[#7D9070] p-[3px] shadow-[0_12px_32px_rgba(30,37,26,0.18)] dark:from-[#A7B89A] dark:via-[#647858] dark:to-[#2C3727]">
                <div className="relative size-[180px] overflow-hidden rounded-full border-4 border-[#F4F8E9] bg-[#F4F8E9] dark:border-[#11160F] dark:bg-[#11160F] min-[380px]:size-[200px] sm:size-[245px] lg:size-[260px]">
                  {!showFallbackIcon ? (
                    <img
                      ref={imgRef}
                      src={imageSrc}
                      alt="Sifen Beyan"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      onError={() => setFailedSrc(imageSrc)}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E9F0E2] to-[#D4DFCA] dark:from-[#161D14] dark:to-[#242F20]">
                      <Code2 size={84} className="text-[#45523D] dark:text-[#A7B89A]" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Name underneath profile photo */}
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1E251A] dark:text-[#EFF4EA] sm:text-4xl">
              Sifen{" "}
              <span className="text-[#F4F8E9] dark:text-[#A7B89A]">Beyan</span>
            </h1>
          </div>
        </div>

        {/* RIGHT SIDE: ROLES, HEADLINE & ACTION BUTTONS */}
        <div className="animate-fade-up-delay min-w-0 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7B89A] bg-[#A7B89A]/35 px-4 py-1.5 text-xs font-bold tracking-wide text-[#1E251A] dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA] sm:text-sm">
              <Code2 size={15} className="text-[#45523D] dark:text-[#A7B89A]" />
              Full-Stack Developer
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7B89A]/70 bg-[#FAFDF4] px-4 py-1.5 text-xs font-bold tracking-wide text-[#1E251A] dark:border-[#A7B89A]/30 dark:bg-[#192117] dark:text-[#DCE6D4] sm:text-sm">
              <ShieldCheck size={15} className="text-[#45523D] dark:text-[#A7B89A]" />
              Aspiring Cybersecurity
            </span>
          </div>

          <h2 className="mb-8 break-words text-[1.7rem] font-extrabold leading-[1.15] tracking-tight text-[#1E251A] dark:text-[#EFF4EA] min-[380px]:text-3xl sm:text-5xl lg:text-[3.25rem]">
            Building{" "}
            <span className="inline-block rounded-xl bg-[#A7B89A]/55 px-2.5 py-0.5 text-[#1E251A] dark:border dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/20 dark:text-[#DCE6D4]">
              Modern, Secure
            </span>{" "}
            &amp; Scalable Web Systems.
          </h2>

          {/* ACTION BUTTONS: Explore My Work, Resume, Contact Me */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-[#A7B89A] px-6 py-3.5 text-sm font-bold text-[#1E251A] shadow-[0_12px_28px_rgba(82,97,73,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#93A685] dark:text-[#11160F] dark:shadow-[0_12px_28px_rgba(0,0,0,0.35)] dark:hover:bg-[#B8C7AC]"
            >
              Explore My Work
              <ArrowRight size={18} />
            </a>

            {profile.resumeUrl ? (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#A7B89A] bg-[#FAFDF4] px-6 py-3.5 text-sm font-bold text-[#1E251A] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A7B89A]/35 dark:border-[#A7B89A]/35 dark:bg-[#192117] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20"
              >
                <Download size={18} />
                Resume
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="Resume not uploaded yet"
                className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#A7B89A]/45 bg-[#E8EFE0]/80 px-6 py-3.5 text-sm font-bold text-[#66755D] opacity-80 dark:border-[#A7B89A]/20 dark:bg-[#161D14] dark:text-[#7F8E76]"
              >
                <Download size={18} />
                Resume
              </button>
            )}

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-[#A7B89A] bg-[#FAFDF4] px-6 py-3.5 text-sm font-bold text-[#1E251A] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A7B89A]/35 dark:border-[#A7B89A]/35 dark:bg-[#192117] dark:text-[#EFF4EA] dark:hover:bg-[#A7B89A]/20"
            >
              <Mail size={18} />
              Contact Me
            </a>
          </div>
        </div>
      </div>

      {/* SCROLL INDICATOR */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 animate-bounce text-[#526149] transition hover:text-[#1E251A] dark:text-[#A7B89A]/80 dark:hover:text-[#EFF4EA] md:block"
      >
        <ArrowDown size={22} />
      </a>
    </section>
  );
}
