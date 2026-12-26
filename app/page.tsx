import {
  ArrowUpRight,
  BookOpen,
  Braces,
  Code2,
  Database,
  Mail,
  MapPin,
  PanelsTopLeft,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  Wrench,
} from "lucide-react";

import type { IconType } from "react-icons";
import {
  FaGithub,
  FaLinkedin,
  FaTelegramPlane,
  FaWhatsapp,
} from "react-icons/fa";
import {
  SiBurpsuite,
  SiCplusplus,
  SiCss,
  SiGit,
  SiGithub,
  SiHackthebox,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiMongoose,
  SiNextdotjs,
  SiNodedotjs,
  SiPostman,
  SiPython,
  SiReact,
  SiRender,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";

import BootcampExperience from "./components/BootcampExperience";
import ContactForm from "./components/ContactForm";
import PublicProjects from "./components/PublicProjects";
import HeroProfile from "./components/HeroProfile";
import MobileNav from "./components/MobileNav";
import ThemeToggle from "./components/ThemeToggle";

interface SkillItem {
  name: string;
  icon: IconType;
  color: string;
}

interface SkillCategory {
  category: string;
  icon: typeof Braces;
  items: SkillItem[];
}

const navigation = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Projects", href: "#projects" },
  { name: "Skills", href: "#skills" },
  { name: "Contact", href: "#contact" },
];

const aboutCards = [
  {
    title: "Full-Stack Development",
    description:
      "Building modern, responsive, and secure web applications.",
    icon: Code2,
  },
  {
    title: "Cybersecurity",
    description:
      "Exploring security, penetration testing, and vulnerability analysis.",
    icon: ShieldCheck,
  },
  {
    title: "Continuous Learning",
    description:
      "Always learning, growing, collaborating, and improving my skills.",
    icon: BookOpen,
  },
];

const skillCategories: SkillCategory[] = [
  {
    category: "Programming Languages",
    icon: Braces,
    items: [
      { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
      { name: "TypeScript", icon: SiTypescript, color: "#61A5FA" },
      { name: "Python", icon: SiPython, color: "#FFD43B" },
      { name: "C++", icon: SiCplusplus, color: "#659AD2" },
    ],
  },
  {
    category: "Frontend Development",
    icon: PanelsTopLeft,
    items: [
      { name: "React", icon: SiReact, color: "#61DAFB" },
      { name: "Next.js", icon: SiNextdotjs, color: "#F4F8E9" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "#38BDF8" },
      { name: "HTML", icon: SiHtml5, color: "#F16529" },
      { name: "CSS", icon: SiCss, color: "#3B82F6" },
    ],
  },
  {
    category: "Backend & Database",
    icon: Database,
    items: [
      { name: "Node.js", icon: SiNodedotjs, color: "#68A063" },
      { name: "MongoDB", icon: SiMongodb, color: "#4DB33D" },
      { name: "Mongoose", icon: SiMongoose, color: "#F87171" },
    ],
  },
  {
    category: "Development Tools & Platforms",
    icon: Wrench,
    items: [
      { name: "Git", icon: SiGit, color: "#F05032" },
      { name: "GitHub", icon: SiGithub, color: "#F4F8E9" },
      { name: "VS Code", icon: VscVscode, color: "#38BDF8" },
      { name: "Postman", icon: SiPostman, color: "#FF6C37" },
      { name: "Vercel", icon: SiVercel, color: "#F4F8E9" },
      { name: "Render", icon: SiRender, color: "#A7B89A" },
    ],
  },
  {
    category: "Cybersecurity & Security Practice",
    icon: ShieldCheck,
    items: [
      { name: "Burp Suite", icon: SiBurpsuite, color: "#FF6633" },
      { name: "Hack The Box", icon: SiHackthebox, color: "#A7B89A" },
    ],
  },
];

const contactMethods = [
  {
    name: "Email",
    detail: "sifenbeyan@gmail.com",
    href: "mailto:sifenbeyan@gmail.com",
    icon: Mail,
    color: "#EA4335",
  },
  {
    name: "Phone",
    detail: "+251 922 711 439",
    href: "tel:+251922711439",
    icon: Phone,
    color: "#16A34A",
  },
  {
    name: "Telegram",
    detail: "@Fenzy31",
    href: "https://t.me/Fenzy31",
    icon: FaTelegramPlane,
    color: "#229ED9",
  },
  {
    name: "WhatsApp",
    detail: "+251 922 711 439",
    href: "https://wa.me/251922711439",
    icon: FaWhatsapp,
    color: "#25D366",
  },
  {
    name: "LinkedIn",
    detail: "Connect on LinkedIn",
    href: "https://linkedin.com/in/sifen-beyan-10511a3b3/",
    icon: FaLinkedin,
    color: "#0A66C2",
  },
  {
    name: "GitHub",
    detail: "github.com/sifen-Tech",
    href: "https://github.com/sifen-Tech",
    icon: FaGithub,
    color: "#181717",
  },
];

const cardStyle =
  "rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] shadow-[0_8px_24px_rgba(82,97,73,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#8FA281] hover:shadow-[0_16px_38px_rgba(82,97,73,0.14)] dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)] dark:hover:border-[#A7B89A]/70";

const sectionLabel =
  "mb-3 inline-flex items-center gap-2 rounded-full bg-[#A7B89A]/45 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E251A] dark:border dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/15 dark:text-[#A7B89A]";

const sectionTitle =
  "text-3xl font-bold tracking-tight text-[#1E251A] dark:text-[#EFF4EA] sm:text-4xl";

export default function Home() {
  return (
    <main className="background-glow min-h-screen overflow-x-hidden bg-[#F4F8E9] text-[#1E251A] dark:bg-[#11160F] dark:text-[#EFF4EA]">
      {/* NAVIGATION */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#A7B89A]/45 bg-[#F4F8E9]/90 backdrop-blur-xl dark:border-[#A7B89A]/20 dark:bg-[#11160F]/88">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-5 sm:px-6">
          <a
            href="#home"
            className="flex shrink-0 items-center gap-2.5 text-lg font-bold text-[#1E251A] dark:text-[#EFF4EA] sm:text-xl"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#A7B89A] text-[#1E251A] dark:text-[#11160F]">
              <Code2 size={20} />
            </span>
            <span>
              My <span className="text-[#5C704F] dark:text-[#A7B89A]">Portfolio</span>
            </span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-sm font-semibold text-[#45523D] transition-colors hover:text-[#1E251A] dark:text-[#B9C6B1] dark:hover:text-[#A7B89A]"
              >
                {item.name}
              </a>
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 sm:gap-3">
            <ThemeToggle />

            <a
              href="#contact"
              className="hidden items-center gap-2 rounded-full bg-[#A7B89A] px-5 py-2.5 text-sm font-bold text-[#1E251A] transition-all hover:bg-[#93A685] dark:text-[#11160F] dark:hover:bg-[#B8C7AC] sm:inline-flex"
            >
              Let&apos;s Talk <ArrowUpRight size={16} />
            </a>

            <MobileNav items={navigation} />
          </div>
        </nav>
      </header>

      {/* HERO */}
      <div className="relative pt-[76px]">
        <HeroProfile />
      </div>

      {/* ABOUT */}
      <section
        id="about"
        className="scroll-mt-24 px-5 py-14 sm:px-6 lg:py-20"
      >
        <div className="mx-auto grid max-w-7xl gap-8 rounded-3xl border border-[#8A9C7D]/60 bg-[#A7B89A] p-5 text-[#1E251A] shadow-[0_24px_60px_rgba(82,97,73,0.18)] dark:border-[#A7B89A]/25 dark:bg-[#1E261B] dark:text-[#EFF4EA] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-9 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* LEFT SIDE — PROFESSIONAL FEATURE CARDS */}
          <div className="min-w-0 space-y-4 lg:col-span-5">
            {aboutCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group flex items-start gap-4 rounded-2xl border border-[#F4F8E9]/60 bg-[#F4F8E9]/90 p-4 transition-all duration-300 hover:-translate-y-1 hover:bg-[#FAFDF4] dark:border-[#A7B89A]/20 dark:bg-[#141B12] dark:hover:border-[#A7B89A]/50 dark:hover:bg-[#192117] sm:p-5"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#A7B89A] text-[#1E251A] transition-transform duration-300 group-hover:scale-105 dark:text-[#11160F]">
                    <Icon size={24} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="mb-1.5 text-base font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                      {item.title}
                    </h3>

                    <p className="text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1]">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT SIDE — ABOUT ME */}
          <div className="min-w-0 border-t border-[#1E251A]/15 pt-7 dark:border-[#A7B89A]/20 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#F4F8E9]/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E251A] dark:border dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/15 dark:text-[#A7B89A]">
              GET TO KNOW ME
            </p>

            <h2 className="mb-6 text-3xl font-bold tracking-tight text-[#1E251A] dark:text-[#EFF4EA] sm:text-4xl">
              About <span className="text-[#F4F8E9] dark:text-[#A7B89A]">Me</span>
            </h2>

            <div className="space-y-5 text-sm leading-7 text-[#232B1E] dark:text-[#C5D2BD] sm:text-base sm:leading-8">
              <p>
                I am a{" "}
                <strong className="rounded bg-[#F4F8E9]/65 px-1.5 py-0.5 font-semibold text-[#1E251A] dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA]">
                  Computer Science and Engineering student
                </strong>{" "}
                and{" "}
                <strong className="rounded bg-[#F4F8E9]/85 px-1.5 py-0.5 font-semibold text-[#1E251A] dark:bg-[#A7B89A]/25 dark:text-[#A7B89A]">
                  Full-Stack Web Developer
                </strong>{" "}
                passionate about building{" "}
                <strong className="font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                  modern, responsive, and secure web applications
                </strong>
                .
              </p>

              <p>
                I am particularly interested in{" "}
                <strong className="rounded bg-[#F4F8E9]/85 px-1.5 py-0.5 font-semibold text-[#1E251A] dark:bg-[#A7B89A]/25 dark:text-[#A7B89A]">
                  Cybersecurity 
                </strong>
                , where I explore{" "}
                <strong className="font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                  vulnerabilities
                </strong>{" "}
                and learn how to{" "}
                <strong className="font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                  protect digital systems
                </strong>
                .
              </p>

              <p>
                I value{" "}
                <strong className="rounded bg-[#F4F8E9]/65 px-1.5 py-0.5 font-semibold text-[#1E251A] dark:bg-[#A7B89A]/20 dark:text-[#EFF4EA]">
                  teamwork, collaboration, and continuous learning
                </strong>{" "}
                while developing practical solutions and growing as a{" "}
                <strong className="font-bold text-[#1E251A] dark:text-[#A7B89A]">
                  software engineer
                </strong>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY & BOOTCAMP EXPERIENCE */}
      <BootcampExperience />

      {/* PROJECTS */}
      <section
        id="projects"
        className="scroll-mt-24 px-5 py-14 sm:px-6 lg:py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className={sectionTitle}>
              Featured{" "}
              <span className="text-[#5C704F] dark:text-[#A7B89A]">
                Projects
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1] sm:text-base">
              Click any project to explore detailed breakdowns, technologies, and
              live demos.
            </p>
          </div>

          <PublicProjects />
        </div>
      </section>

      {/* BEYOND DEVELOPMENT */}
      <section className="px-5 py-14 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 text-center">
            <h2 className="text-2xl font-extrabold uppercase tracking-[0.16em] text-[#1E251A] dark:text-[#EFF4EA] sm:text-3xl">
              BEYOND DEVELOPMENT
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <a
              href="https://github.com/sifen-Tech/Portswigger-Labs-Progress-tracker-"
              target="_blank"
              rel="noopener noreferrer"
              className={`${cardStyle} group flex min-w-0 flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6`}
            >
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#A7B89A] text-[#1E251A] dark:text-[#11160F]">
                <ShieldAlert size={32} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="mb-2 text-lg font-bold text-[#1E251A] transition-colors group-hover:text-[#45523D] dark:text-[#EFF4EA] dark:group-hover:text-[#A7B89A]">
                  Cybersecurity 
                </h3>

                <p className="mb-4 text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1]">
                  Exploring security labs, vulnerability assessment, and
                  hands-on penetration testing practice.
                </p>

                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1E251A] dark:text-[#A7B89A]">
                  <FaGithub size={17} />
                  View Repository{" "}
                  <ArrowUpRight size={15} className="text-[#5C704F] dark:text-[#A7B89A]" />
                </span>
              </div>
            </a>

            <a
              href="https://github.com/sifen-Tech/ASTUSummerBootcamp-CP"
              target="_blank"
              rel="noopener noreferrer"
              className={`${cardStyle} group flex min-w-0 flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6`}
            >
              <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#A7B89A] text-[#1E251A] dark:text-[#11160F]">
                <Trophy size={32} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="mb-2 text-lg font-bold text-[#1E251A] transition-colors group-hover:text-[#45523D] dark:text-[#EFF4EA] dark:group-hover:text-[#A7B89A]">
                  Competitive Programming
                </h3>

                <p className="mb-4 text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1]">
                  Practicing algorithms, data structures, and problem-solving
                  through programming challenges.
                </p>

                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1E251A] dark:text-[#A7B89A]">
                  <FaGithub size={17} />
                  View Repository{" "}
                  <ArrowUpRight size={15} className="text-[#5C704F] dark:text-[#A7B89A]" />
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section
        id="skills"
        className="scroll-mt-24 px-5 py-14 sm:px-6 lg:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className={sectionTitle}>
              Technical{" "}
              <span className="text-[#5C704F] dark:text-[#A7B89A]">
                Skills
              </span>
            </h2>
          </div>

          <div className="space-y-12 sm:space-y-14">
            {skillCategories.map((group) => {
              const CategoryIcon = group.icon;

              return (
                <div key={group.category}>
                  <div className="mb-6 flex items-center justify-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#A7B89A]/35 text-[#1E251A] dark:bg-[#A7B89A]/15 dark:text-[#A7B89A]">
                      <CategoryIcon size={17} aria-hidden="true" />
                    </span>
                    <h3 className="text-center text-lg font-bold tracking-tight text-[#45523D] dark:text-[#A7B89A] sm:text-xl">
                      {group.category}
                    </h3>
                  </div>

                  <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
                    {group.items.map((skill) => {
                      const SkillIcon = skill.icon;

                      return (
                        <div
                          key={skill.name}
                          className={`${cardStyle} group/skill flex w-[calc(50%-0.5rem)] min-w-0 flex-col items-center justify-center px-4 py-6 text-center sm:w-[calc(33.333%-0.84rem)] sm:px-5 sm:py-7 lg:w-[calc(25%-0.94rem)]`}
                        >
                          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#242C1F] shadow-[0_6px_16px_rgba(30,37,26,0.16)] transition-transform duration-300 group-hover/skill:scale-110 dark:border dark:border-[#A7B89A]/20 dark:bg-[#11160F] dark:shadow-[0_6px_16px_rgba(0,0,0,0.45)] sm:size-16">
                            <SkillIcon
                              className="size-7 sm:size-8"
                              style={{ color: skill.color }}
                              aria-hidden="true"
                            />
                          </span>
                          <span className="mt-4 w-full truncate text-sm font-bold text-[#1E251A] dark:text-[#EFF4EA] sm:text-[15px]">
                            {skill.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section
        id="contact"
        className="scroll-mt-24 px-5 py-14 sm:px-6 lg:py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className={sectionLabel}>GET IN TOUCH</p>

            <h2 className={sectionTitle}>
              Let&apos;s{" "}
              <span className="underline decoration-[#A7B89A] decoration-4 underline-offset-4">
                Connect
              </span>
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
            {/* CONTACT INFORMATION */}
            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#8A9C7D]/60 bg-[#A7B89A] p-5 text-[#1E251A] shadow-[0_18px_45px_rgba(82,97,73,0.16)] dark:border-[#A7B89A]/25 dark:bg-[#1E261B] dark:text-[#EFF4EA] dark:shadow-[0_18px_45px_rgba(0,0,0,0.4)] sm:p-8">
              <div className="grid gap-3 sm:grid-cols-2">
                {contactMethods.map((contact) => {
                  const Icon = contact.icon;
                  const isExternal = !["Email", "Phone"].includes(
                    contact.name
                  );

                  return (
                    <a
                      key={contact.name}
                      href={contact.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#F4F8E9]/60 bg-[#F4F8E9]/95 p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white dark:border-[#A7B89A]/20 dark:bg-[#141B12] dark:hover:border-[#A7B89A]/50 dark:hover:bg-[#192117]"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#1E251A]/10 bg-white transition-transform duration-300 group-hover:scale-105 dark:border-[#A7B89A]/20 dark:bg-[#F4F8E9]">
                        <Icon
                          size={19}
                          style={{ color: contact.color }}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#526149] dark:text-[#97A68E]">
                          {contact.name}
                        </p>
                        <p className="truncate text-sm font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                          {contact.detail}
                        </p>
                      </div>

                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-[#526149] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1E251A] dark:text-[#97A68E] dark:group-hover:text-[#A7B89A]"
                      />
                    </a>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F4F8E9]/60 bg-[#F4F8E9]/95 px-4 py-3.5 dark:border-[#A7B89A]/20 dark:bg-[#141B12]">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#1E251A]/10 bg-white dark:border-[#A7B89A]/20 dark:bg-[#F4F8E9]">
                    <MapPin className="text-[#E11D48]" size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#526149] dark:text-[#97A68E]">
                      Location
                    </p>
                    <p className="text-sm font-semibold text-[#1E251A] dark:text-[#EFF4EA]">
                      Adama,Ethiopia
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#A7B89A] bg-[#A7B89A]/35 px-3 py-1 text-xs font-bold text-[#1E251A] dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/15 dark:text-[#EFF4EA]">
                  <span className="size-1.5 rounded-full bg-[#16A34A]" />
                  Open to Remote
                </span>
              </div>
            </div>

            {/* CONTACT FORM */}
            <div className={`${cardStyle} min-w-0 p-5 sm:p-8`}>
              <h3 className="mb-2 text-xl font-bold text-[#1E251A] dark:text-[#EFF4EA]">
                Send Me a Message
              </h3>
              <p className="mb-6 text-sm text-[#45523D] dark:text-[#B9C6B1]">
                Fill out the form and I&apos;ll get back to you as soon as
                possible.
              </p>

              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#8A9C7D]/50 bg-[#A7B89A] text-[#1E251A] dark:border-[#A7B89A]/20 dark:bg-[#192117] dark:text-[#EFF4EA]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-7 sm:px-6 md:flex-row">
          

          
          
          <p className="text-center text-xs font-medium text-[#2A3324] dark:text-[#B9C6B1] sm:text-sm">
            © 2026 Sifen Beyan. All rights reserved.
          </p>

          
        </div>
      </footer>
    </main>
  );
}
