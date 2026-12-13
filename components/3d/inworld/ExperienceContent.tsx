"use client"

import { experiences } from "@/data/experience"

export function ExperienceContent() {
  return (
    <div className="h-full flex flex-col bg-teal">
      <div className="px-5 pt-4 pb-2 text-paper font-mono text-[11px] uppercase tracking-widest">Experience</div>
      <ol className="inworld-scroll flex-1 px-5 pb-5 space-y-3">
        {experiences.map((exp) => (
          <li key={`${exp.company}-${exp.role}`} className="paper-card rounded-lg p-3">
            {exp.roles ? (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-extrabold text-[16px] leading-tight">{exp.company}</h3>
                  <span className="font-mono text-[10px] whitespace-nowrap opacity-70">{exp.duration}</span>
                </div>
                <div className="text-[13px] font-semibold">{exp.location}</div>
                {/* Promotions, newest first, on a small timeline */}
                <ol className="mt-2 ml-1 border-l-2 border-ink/30 space-y-1.5">
                  {exp.roles.map((role, i) => (
                    <li key={role.title} className="relative pl-3">
                      <span className={`absolute -left-[5px] top-1.5 w-2 h-2 rounded-full border border-ink ${i === 0 ? "bg-coral" : "bg-cream"}`} />
                      <div className="flex items-baseline justify-between gap-3">
                        <span className={`text-[13px] leading-tight ${i === 0 ? "font-extrabold" : "font-semibold"}`}>
                          {role.title}
                          {role.note && <span className="ml-1.5 whitespace-nowrap text-[9px] font-mono uppercase tracking-wider px-1 py-px rounded bg-mustard border border-ink/30">{role.note}</span>}
                        </span>
                        <span className="font-mono text-[10px] whitespace-nowrap opacity-70">{role.duration}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-extrabold text-[16px] leading-tight">{exp.role}</h3>
                  <span className="font-mono text-[10px] whitespace-nowrap opacity-70">{exp.duration}</span>
                </div>
                <div className="text-[13px] font-semibold">{exp.company} · {exp.location}</div>
              </>
            )}
            <div className="flex flex-wrap gap-1 mt-2">
              {exp.techStack.map((tech) => (
                <span key={tech} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cream border border-ink/30">{tech}</span>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
