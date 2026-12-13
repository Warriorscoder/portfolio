"use client"

import { FaGithub, FaLinkedinIn } from "react-icons/fa6"
import { FiMail } from "react-icons/fi"
import { profile, education } from "@/data/profile"

export function AboutContent() {
  const degree = education[0]

  return (
    <div className="h-full flex flex-col p-6 gap-4 bg-mustard">
      <div className="w-20 h-20 rounded-full bg-paper border-2 border-ink flex items-center justify-center text-2xl font-extrabold shrink-0">
        AB
      </div>

      <div>
        <h1 className="text-3xl font-extrabold leading-tight">{profile.name}</h1>
        <span className="inline-block mt-2 px-2.5 py-1 text-[11px] font-mono uppercase tracking-widest bg-ink text-paper rounded">
          {profile.title}
        </span>
      </div>

      <p className="text-[15px] leading-relaxed">{profile.bio}</p>

      <div className="paper-card rounded-lg p-3 text-[13px] leading-snug">
        <div className="font-bold">{degree.program}</div>
        <div>{degree.school}</div>
        <div className="font-mono text-[11px] mt-1 opacity-70">{degree.years}</div>
      </div>

      <div className="mt-auto flex gap-2">
        <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="paper-card rounded-lg p-2.5 hover:bg-cream"><FaGithub size={18} /></a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="paper-card rounded-lg p-2.5 hover:bg-cream"><FaLinkedinIn size={18} /></a>
        <a href={`mailto:${profile.email}`} aria-label="Email" className="paper-card rounded-lg p-2.5 hover:bg-cream"><FiMail size={18} /></a>
      </div>
    </div>
  )
}
