"use client"

import { useEffect, useState } from "react"
import { FiDownload } from "react-icons/fi"
import { profile, education, RESUME_PATH } from "@/data/profile"
import { experiences } from "@/data/experience"
import { projects, PROJECT_CATEGORY_LABELS, ProjectCategory } from "@/data/projects"
import { skills, SKILL_GROUP_LABELS, SkillGroup } from "@/data/skills"

const PAGES = ["Cover", "Experience", "Projects", "Skills", "Education"] as const
type Page = (typeof PAGES)[number]

const GROUP_BG: Record<SkillGroup, string> = {
  frontend: "bg-coral",
  backend: "bg-teal",
  data: "bg-mustard",
  devops: "bg-lavender",
}

// The download tab only shows once public/resume.pdf exists.
function useResumeAvailable() {
  const [available, setAvailable] = useState(false)
  useEffect(() => {
    let cancelled = false
    fetch(RESUME_PATH, { method: "HEAD" })
      .then((res) => {
        const isPdf = res.headers.get("content-type")?.includes("pdf")
        if (!cancelled) setAvailable(res.ok && Boolean(isPdf))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])
  return available
}

export function ResumeContent() {
  const [page, setPage] = useState<Page>("Cover")
  const resumeAvailable = useResumeAvailable()

  return (
    <div className="h-full flex flex-col">
      {/* Page tabs, like sticky tabs on a notebook edge */}
      <div className="flex gap-1 px-3 pt-3 border-b-2 border-ink">
        {PAGES.map((p) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            className={`px-2 py-1 text-[10px] font-mono uppercase tracking-wide rounded-t border-2 border-b-0 border-ink -mb-0.5 ${
              p === page ? "bg-paper font-bold" : "bg-cream opacity-70 hover:opacity-100"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Keyed by page so each tab change replays the page-turn animation */}
      <div
        key={page}
        className="page-turn inworld-scroll flex-1 px-5 py-4"
        style={{ backgroundImage: "repeating-linear-gradient(transparent 0 23px, rgba(42,34,51,0.08) 23px 24px)" }}
      >
        {page === "Cover" && (
          <div className="h-full flex flex-col justify-center gap-3">
            <h1 className="text-3xl font-extrabold leading-tight">{profile.name}</h1>
            <div className="font-mono text-[12px] uppercase tracking-widest">{profile.title}</div>
            <p className="text-[14px] leading-relaxed">{profile.bio}</p>
            <div className="text-[12px] font-mono space-y-0.5 opacity-80">
              <div>{profile.email}</div>
              <div>{profile.github.replace("https://", "")}</div>
              <div>{profile.linkedin.replace("https://www.", "")}</div>
            </div>
          </div>
        )}

        {page === "Experience" && (
          <ul className="space-y-3">
            {experiences.map((exp) => (
              <li key={`${exp.company}-${exp.role}`}>
                <div className="font-bold text-[14px]">{exp.roles ? exp.company : exp.role}</div>
                {exp.roles ? (
                  <>
                    <div className="text-[12px]">{exp.location} · <span className="font-mono text-[10px] opacity-60">{exp.duration}</span></div>
                    {exp.roles.map((role) => (
                      <div key={role.title} className="flex justify-between gap-2 text-[12px]">
                        <span>{role.title}{role.note && <span className="opacity-60"> ({role.note})</span>}</span>
                        <span className="font-mono text-[10px] opacity-60 whitespace-nowrap">{role.duration}</span>
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    <div className="text-[12px]">{exp.company} · {exp.location}</div>
                    <div className="font-mono text-[10px] opacity-60">{exp.duration}</div>
                  </>
                )}
                <div className="text-[11px] mt-0.5 opacity-80">{exp.techStack.join(" · ")}</div>
              </li>
            ))}
          </ul>
        )}

        {page === "Projects" && (
          <div className="space-y-4">
            {(Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategory[]).map((category) => (
              <div key={category}>
                <div className="font-mono text-[10px] uppercase tracking-widest mb-1">{PROJECT_CATEGORY_LABELS[category]}</div>
                <ul className="space-y-3">
                  {projects.filter((p) => p.category === category).map((project) => (
                    <li key={project.id}>
                      <div className="font-bold text-[14px]">{project.title}</div>
                      <p className="text-[12px] leading-snug opacity-85">{project.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {page === "Skills" && (
          <div className="space-y-3">
            {(Object.keys(SKILL_GROUP_LABELS) as SkillGroup[]).map((group) => (
              <div key={group}>
                <div className="font-mono text-[10px] uppercase tracking-widest mb-1">{SKILL_GROUP_LABELS[group]}</div>
                <div className="flex flex-wrap gap-1">
                  {skills.filter((s) => s.group === group).map((s) => (
                    <span key={s.name} className={`text-[11px] px-1.5 py-0.5 rounded border border-ink ${GROUP_BG[group]}`}>{s.name}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {page === "Education" && (
          <ul className="space-y-4">
            {education.map((edu) => (
              <li key={edu.school}>
                <div className="font-bold text-[14px] leading-snug">{edu.school}</div>
                <div className="text-[12px]">{edu.program}</div>
                <div className="font-mono text-[10px] opacity-60">{edu.years}{edu.score && ` · ${edu.score}`}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {resumeAvailable && (
        <a
          href={RESUME_PATH}
          download
          className="paper-card bg-mustard m-3 mt-0 rounded-lg py-2 text-center text-[12px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2"
        >
          <FiDownload /> Download PDF
        </a>
      )}
    </div>
  )
}
