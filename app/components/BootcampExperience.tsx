import { Clock, Code2, ShieldCheck } from "lucide-react";

interface BootcampItem {
  id: string;
  duration: string;
  title: string;
  description: string;
  tags: string[];
  icon: typeof Code2;
}

const bootcamps: BootcampItem[] = [
  {
    id: "astumsj-summer-bootcamp",
    duration: "3 Months",
    title: "ASTUMSJ Summer Dev & CP Bootcamp",
    description:
      "Participated in a three-month summer bootcamp focused on software development and competitive programming. Collaborated with other students, strengthened problem-solving skills, and gained practical development experience.",
    tags: [
      "Software Development",
      "Competitive Programming",
      "Team Collaboration",
      "Final 3-Week Project",
    ],
    icon: Code2,
  },
  {
    id: "csec-astu-cybersecurity-bootcamp",
    duration: "2 Months",
    title: "CSEC ASTU Cybersecurity Bootcamp",
    description:
      "Participated in a two-month cybersecurity bootcamp focused on practical security learning. Worked through hands-on Burp Suite labs and explored web application vulnerabilities.",
    tags: [
      "Cybersecurity",
      "Burp Suite",
      "Web Security",
      "Hands-on Labs",
    ],
    icon: ShieldCheck,
  },
];

export default function BootcampExperience() {
  return (
    <section
      id="experience"
      aria-labelledby="bootcamp-experience-heading"
      className="scroll-mt-24 px-5 py-14 sm:px-6 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10">
          <h2
            id="bootcamp-experience-heading"
            className="text-3xl font-bold tracking-tight text-[#1E251A] dark:text-[#EFF4EA] sm:text-4xl"
          >
            
            <span className="underline decoration-[#A7B89A] decoration-4 underline-offset-4">
              Bootcamp Experience
            </span>
          </h2>

          
        </div>

        {/* Experience Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {bootcamps.map((bootcamp) => {
            const Icon = bootcamp.icon;

            return (
              <article
                key={bootcamp.id}
                className="group flex h-full min-w-0 flex-col rounded-2xl border border-[#A7B89A]/55 bg-[#FAFDF4] p-5 shadow-[0_8px_24px_rgba(82,97,73,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#8FA281] hover:shadow-[0_18px_40px_rgba(82,97,73,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-[#A7B89A]/25 dark:bg-[#192117] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)] dark:hover:border-[#A7B89A]/70 sm:p-7"
              >
                {/* Card Top Row: Icon & Duration Badge */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#A7B89A] text-[#1E251A] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none dark:text-[#11160F]">
                    <Icon size={24} aria-hidden="true" />
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#A7B89A]/70 bg-[#A7B89A]/25 px-3 py-1 text-xs font-bold text-[#1E251A] dark:border-[#A7B89A]/35 dark:bg-[#A7B89A]/15 dark:text-[#A7B89A]">
                    <Clock size={13} aria-hidden="true" />
                    {bootcamp.duration}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className="mb-3 text-lg font-bold leading-snug text-[#1E251A] transition-colors group-hover:text-[#45523D] motion-reduce:transition-none dark:text-[#EFF4EA] dark:group-hover:text-[#A7B89A] sm:text-xl">
                  {bootcamp.title}
                </h3>

                <p className="mb-6 text-sm leading-6 text-[#45523D] dark:text-[#B9C6B1] sm:text-[15px] sm:leading-7">
                  {bootcamp.description}
                </p>

                {/* Experience Tags */}
                <div className="mt-auto border-t border-[#A7B89A]/40 pt-4 dark:border-[#A7B89A]/20">
                  <ul
                    aria-label={`${bootcamp.title} highlights`}
                    className="flex flex-wrap gap-2"
                  >
                    {bootcamp.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-md border border-[#A7B89A]/60 bg-[#A7B89A]/25 px-2.5 py-1 text-xs font-semibold text-[#1E251A] dark:border-[#A7B89A]/30 dark:bg-[#11160F]/90 dark:text-[#DCE6D4]"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
