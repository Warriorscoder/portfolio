"use client"

import { useState } from "react"
import { FaGithub, FaArrowUpRightFromSquare } from "react-icons/fa6"
import { projects, projectDetails, PROJECT_CATEGORY_LABELS, ProjectCategory } from "@/data/projects"

export function ProjectsContent() {
  const [openId, setOpenId] = useState(projects[0]?.id)
  const details = projectDetails.find((d) => d.id === openId)

  return (
    <div className="h-full flex flex-col bg-ink text-paper">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-paper/15">
        <span className="w-2.5 h-2.5 rounded-full bg-coral" />
        <span className="w-2.5 h-2.5 rounded-full bg-mustard" />
        <span className="w-2.5 h-2.5 rounded-full bg-teal" />
        <span className="ml-3 font-mono text-[11px] opacity-60">~/projects</span>
      </div>

      <div className="flex-1 flex min-h-0">
        <div className="inworld-scroll w-[38%] border-r border-paper/15 py-2">
          {(Object.keys(PROJECT_CATEGORY_LABELS) as ProjectCategory[]).map((category) => (
            <div key={category} className="mb-2">
              <div className="px-3 pt-1 pb-1 font-mono text-[10px] uppercase tracking-widest opacity-50">
                {PROJECT_CATEGORY_LABELS[category]}
              </div>
              <ul>
                {projects.filter((p) => p.category === category).map((project) => (
                  <li key={project.id}>
                    <button
                      onClick={() => setOpenId(project.id)}
                      className={`w-full text-left px-3 py-2 text-[13px] leading-snug transition-colors ${
                        project.id === openId ? "bg-coral text-ink font-bold" : "hover:bg-paper/10"
                      }`}
                    >
                      {project.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="inworld-scroll flex-1 p-4 space-y-3">
          {details ? (
            <>
              <h3 className="text-[18px] font-extrabold leading-tight text-paper">{details.title}</h3>
              <p className="text-[13px] leading-relaxed opacity-90">{details.overview}</p>
              <div className="flex flex-wrap gap-1">
                {details.techStack.map((tech) => (
                  <span key={tech} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-paper/10 border border-paper/20">{tech}</span>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                {details.link && (
                  <a href={details.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[12px] font-bold px-2.5 py-1.5 rounded bg-mustard text-ink">
                    Live <FaArrowUpRightFromSquare size={10} />
                  </a>
                )}
                {details.github && (
                  <a href={details.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[12px] font-bold px-2.5 py-1.5 rounded bg-paper text-ink">
                    Code <FaGithub size={12} />
                  </a>
                )}
              </div>
            </>
          ) : (
            <p className="text-[13px] opacity-70">
              {projects.find((p) => p.id === openId)?.description}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
