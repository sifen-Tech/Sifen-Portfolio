"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Code2, ImageOff } from "lucide-react";

interface ProjectDevicePreviewProps {
  title: string;
  desktopImage?: string;
  mobileImage?: string;
  isFramedMobile?: boolean;
  hasDesktopError?: boolean;
  hasMobileError?: boolean;
  onDesktopError?: () => void;
  onMobileError?: () => void;
}

const DEFAULT_SCREEN_RATIO = 16 / 10;
const MIN_SCREEN_RATIO = 1.45;
const MAX_SCREEN_RATIO = 2.1;
const LANDSCAPE_MIN_RATIO = 1.15;

const KEYBOARD_ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.4],
  [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.2],
  [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7],
  [2.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.1],
  [1.1, 1.1, 1.3, 5.2, 1.3, 1.1, 1.1, 1.1],
];

/**
 * Renders a realistic three-quarter 3D laptop + overlapping smartphone mockup
 * with project screenshots aligned inside the physical device screens.
 */
export default function ProjectDevicePreview({
  title,
  desktopImage,
  mobileImage,
  isFramedMobile = false,
  hasDesktopError = false,
  hasMobileError = false,
  onDesktopError,
  onMobileError,
}: ProjectDevicePreviewProps) {
  const [screenRatio, setScreenRatio] = useState<number>(DEFAULT_SCREEN_RATIO);
  const [useContainDesktop, setUseContainDesktop] = useState(false);
  const desktopImgRef = useRef<HTMLImageElement>(null);

  const hasDesktopSrc = Boolean(desktopImage && !hasDesktopError);
  const resolvedMobileSrc = mobileImage || desktopImage;
  const hasMobileSrc = Boolean(
    resolvedMobileSrc &&
      (mobileImage ? !hasMobileError : !hasDesktopError)
  );

  const syncDesktopRatio = useCallback((img: HTMLImageElement | null) => {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const naturalRatio = img.naturalWidth / img.naturalHeight;
    if (naturalRatio >= LANDSCAPE_MIN_RATIO) {
      const clampedRatio = Math.min(
        Math.max(naturalRatio, MIN_SCREEN_RATIO),
        MAX_SCREEN_RATIO
      );
      setScreenRatio(clampedRatio);
      setUseContainDesktop(false);
    } else {
      setScreenRatio(DEFAULT_SCREEN_RATIO);
      setUseContainDesktop(true);
    }
  }, []);

  useEffect(() => {
    if (desktopImgRef.current?.complete) {
      syncDesktopRatio(desktopImgRef.current);
    }
  }, [desktopImage, syncDesktopRatio]);

  const handleMobileError = () => {
    if (mobileImage) {
      onMobileError?.();
    } else {
      onDesktopError?.();
    }
  };

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#A7B89A]/35 bg-gradient-to-br from-[#9EB091] via-[#B4C4A7] to-[#DCE6D4] dark:border-[#A7B89A]/15 dark:from-[#161D14] dark:via-[#222B1E] dark:to-[#2C3927]">
      {/* Isolated softly blurred background layer (never blurs foreground devices or screens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {hasDesktopSrc && (
          <img
            src={desktopImage}
            alt=""
            className="h-full w-full scale-[1.1] object-cover object-top opacity-85 blur-[7px] brightness-[0.94] contrast-[0.96] transition-transform duration-500 ease-out group-hover:scale-[1.14] motion-reduce:transform-none motion-reduce:transition-none dark:opacity-70 dark:brightness-[0.72] dark:contrast-[1.04]"
          />
        )}

        {/* Ambient depth spotlight behind devices */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_68%_at_48%_48%,rgba(244,248,233,0.22),transparent_72%)] dark:bg-[radial-gradient(ellipse_78%_68%_at_48%_48%,rgba(167,184,154,0.14),transparent_72%)]" />

        {/* Soft edge vignette & ground depth scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1E251A]/18 via-[#1E251A]/6 to-[#1E251A]/48 dark:from-[#0C100B]/35 dark:via-[#0E130D]/20 dark:to-[#090D08]/70" />
      </div>

      {/* Proportionally scaled sharp 3D stage */}
      <div className="relative z-10 flex h-full w-full items-center justify-center px-[5%] pt-[5.5%] pb-[4.5%]">
        {/* Main 3D Laptop Assembly (Three-Quarter Perspective) */}
        <div
          style={{ perspective: "1050px" }}
          className="relative z-10 mr-[11%] mt-[1%] w-[67%] transition-transform duration-500 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.018] motion-reduce:transform-none motion-reduce:transition-none"
        >
          {/* Ambient ground contact shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[7.5%] left-[3%] h-[13%] w-[96%] -rotate-1 rounded-full bg-black/42 blur-[10px] dark:bg-black/85"
          />

          {/* Shared 3D coordinate space so lid, screen, hinge, and deck align */}
          <div
            style={{
              transformStyle: "preserve-3d",
              transform: "rotateY(17deg)",
            }}
            className="relative flex w-full flex-col items-center"
          >
            {/* Display Lid Outer Aluminum Shell */}
            <div
              style={{
                transformStyle: "preserve-3d",
                transformOrigin: "bottom center",
                transform: "rotateX(3deg)",
              }}
              className="relative z-10 w-full rounded-t-[8px] bg-gradient-to-br from-[#D2DAD0] via-[#8F998B] to-[#4E574B] p-[1.5px] pl-[2.5px] shadow-[-5px_10px_24px_rgba(17,22,15,0.34)] dark:from-[#5D6659] dark:via-[#343C32] dark:to-[#181D17] dark:shadow-[-6px_14px_30px_rgba(0,0,0,0.75)] sm:rounded-t-[10px] sm:p-[2px] sm:pl-[3px]"
            >
              {/* Glossy Black Glass Bezel */}
              <div className="rounded-t-[6.5px] bg-[#0B0E0B] px-[3.5px] pt-[5px] pb-[4.5px] sm:rounded-t-[8.5px] sm:px-[5px] sm:pt-[7px] sm:pb-[6px]">
                {/* Top Camera Dot */}
                <div
                  aria-hidden="true"
                  className="mx-auto mb-[2.5px] flex items-center justify-center sm:mb-[3.5px]"
                >
                  <span className="h-[3px] w-[3px] rounded-full bg-[#242D23] ring-1 ring-white/25 sm:h-[3.5px] sm:w-[3.5px]" />
                </div>

                {/* Inner Display Area — exact physical boundary for screenshot */}
                <div
                  style={{ aspectRatio: String(screenRatio) }}
                  className="relative w-full overflow-hidden rounded-[2px] bg-[#090B09] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] sm:rounded-[3px]"
                >
                  {hasDesktopSrc ? (
                    <img
                      ref={desktopImgRef}
                      src={desktopImage}
                      alt={`${title} desktop preview`}
                      onLoad={(e) => syncDesktopRatio(e.currentTarget)}
                      onError={onDesktopError}
                      className={`block h-full w-full ${
                        useContainDesktop
                          ? "object-contain"
                          : "object-cover object-top"
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#1B2219] text-[#A7B89A]">
                      {desktopImage ? (
                        <ImageOff size={22} />
                      ) : (
                        <Code2 size={24} />
                      )}
                      <span className="text-[10px] font-medium opacity-80">
                        Desktop preview
                      </span>
                    </div>
                  )}

                  {/* Subtle glass sheen across display */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.09]"
                  />
                </div>
              </div>
            </div>

            {/* Cylindrical Hinge Clutch */}
            <div
              aria-hidden="true"
              className="relative z-10 -mt-[1px] h-[3px] w-[78%] rounded-b-[2px] bg-gradient-to-b from-[#272D25] via-[#111410] to-[#080A08] sm:h-[4px]"
            />

            {/* Foreshortened 3D Unibody Keyboard Deck */}
            <div
              style={{
                transformStyle: "preserve-3d",
                transformOrigin: "top center",
                transform: "rotateX(67deg)",
              }}
              className="relative z-0 -mt-[1px] aspect-[16/5.5] w-full rounded-b-[7px] border border-t-0 border-[#7A8376] bg-gradient-to-b from-[#C7D0C3] via-[#A6B0A0] to-[#879082] px-[5%] pt-[5%] pb-[4%] shadow-[0_12px_24px_rgba(17,22,15,0.36)] dark:border-[#2C332B] dark:from-[#4C5549] dark:via-[#343C32] dark:to-[#1F251E] dark:shadow-[0_14px_28px_rgba(0,0,0,0.82)]"
            >
              {/* Speaker Grilles + Chiclet Keyboard Section */}
              <div
                aria-hidden="true"
                className="mb-[6%] flex h-[56%] w-full items-stretch gap-[2.5%]"
              >
                {/* Left Speaker Grille */}
                <div className="w-[5%] rounded-[2px] bg-[radial-gradient(circle,rgba(0,0,0,0.45)_0.6px,transparent_0.6px)] [background-size:2px_2px] opacity-60 dark:opacity-80" />

                {/* Recessed Keyboard Key-Well with Individual Chiclet Keys */}
                <div className="flex flex-1 flex-col justify-between rounded-[3px] bg-black/28 p-[2px] ring-1 ring-black/15 dark:bg-black/60 dark:ring-white/5">
                  {KEYBOARD_ROWS.map((row, rowIndex) => (
                    <div
                      key={rowIndex}
                      className="flex h-[15%] w-full gap-[1.5px]"
                    >
                      {row.map((flexGrow, keyIndex) => (
                        <div
                          key={keyIndex}
                          style={{ flexGrow }}
                          className="h-full rounded-[1px] bg-gradient-to-b from-[#232821] to-[#121611] shadow-[inset_0_0.5px_0_rgba(255,255,255,0.12)] dark:from-[#262D24] dark:to-[#141813]"
                        />
                      ))}
                    </div>
                  ))}
                </div>

                {/* Right Speaker Grille */}
                <div className="w-[5%] rounded-[2px] bg-[radial-gradient(circle,rgba(0,0,0,0.45)_0.6px,transparent_0.6px)] [background-size:2px_2px] opacity-60 dark:opacity-80" />
              </div>

              {/* Glass Force Touch Trackpad */}
              <div
                aria-hidden="true"
                className="mx-auto h-[29%] w-[34%] rounded-[2px] border border-black/20 bg-black/7 shadow-[inset_0_1px_1px_rgba(0,0,0,0.12)] dark:border-white/12 dark:bg-white/[0.04]"
              />

              {/* 3D Front Chassis Thickness Wall + Thumb Scoop */}
              <div
                aria-hidden="true"
                style={{
                  transformOrigin: "top center",
                  transform: "rotateX(-90deg)",
                }}
                className="absolute inset-x-0 top-full h-[5px] rounded-b-[4px] bg-gradient-to-b from-[#7E8779] to-[#565E52] dark:from-[#2A3029] dark:to-[#151914] sm:h-[6px]"
              >
                <div className="mx-auto h-[2.5px] w-[14%] rounded-b-full bg-black/35 dark:bg-black/75 sm:h-[3px]" />
              </div>
            </div>
          </div>
        </div>

        {/* Overlapping Smartphone Mockup (Foreground Right) */}
        <div
          style={{ perspective: "850px" }}
          className="absolute bottom-[6%] right-[5%] z-20 w-[20.5%] transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
        >
          {/* Phone Ground Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[4.5%] left-[6%] h-[8%] w-[88%] rounded-full bg-black/48 blur-[6px] dark:bg-black/85"
          />

          {/* Phone Body */}
          {isFramedMobile && hasMobileSrc ? (
            <div
              style={{
                transform: "rotateY(-13deg) rotateX(3deg) rotateZ(2deg)",
              }}
              className="relative aspect-[9/17.6] w-full overflow-hidden rounded-[15%] bg-[#0B0E0B] shadow-[-6px_14px_28px_rgba(17,22,15,0.48)] ring-1 ring-black/35 dark:shadow-[-8px_16px_32px_rgba(0,0,0,0.88)] dark:ring-white/15"
            >
              <img
                src={resolvedMobileSrc}
                alt={`${title} mobile preview`}
                onError={handleMobileError}
                className="block h-full w-full scale-[1.045] object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.015] to-white/[0.07]"
              />
            </div>
          ) : (
            <div
              style={{
                transform: "rotateY(-13deg) rotateX(3deg) rotateZ(2deg)",
              }}
              className="relative rounded-[11px] bg-gradient-to-bl from-[#CFD6CB] via-[#687264] to-[#262C24] p-[1.5px] pr-[2.5px] shadow-[6px_14px_26px_rgba(17,22,15,0.45)] dark:from-[#5C6658] dark:via-[#333A31] dark:to-[#141813] dark:shadow-[8px_16px_32px_rgba(0,0,0,0.85)] sm:rounded-[14px] sm:p-[2px] sm:pr-[3px]"
            >
              {/* Phone Black Glass Bezel */}
              <div className="rounded-[9.5px] bg-[#0B0E0B] p-[2px] sm:rounded-[12px] sm:p-[2.5px]">
                {/* Inner Phone Display */}
                <div className="relative aspect-[9/18.5] w-full overflow-hidden rounded-[7.5px] bg-[#090B09] sm:rounded-[9.5px]">
                  {/* Dynamic Island / Speaker Pill */}
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-[3px] z-20 h-[3px] w-[30%] -translate-x-1/2 rounded-full bg-[#151814] ring-1 ring-white/10 sm:top-[4px] sm:h-[4px]"
                  />

                  {hasMobileSrc ? (
                    <img
                      src={resolvedMobileSrc}
                      alt={`${title} mobile preview`}
                      onError={handleMobileError}
                      className="block h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#1B2219] text-[#A7B89A]">
                      <Code2 size={14} />
                    </div>
                  )}

                  {/* Glass Reflection */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.10]"
                  />

                  {/* Bottom Home Indicator */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-[3px] left-1/2 z-20 h-[2px] w-[34%] -translate-x-1/2 rounded-full bg-white/45"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
