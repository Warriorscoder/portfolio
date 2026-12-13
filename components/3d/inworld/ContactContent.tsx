"use client"

import { FaGithub, FaLinkedinIn } from "react-icons/fa6"
import { FiMail } from "react-icons/fi"
import ContactForm from "@/components/ContactForm"
import { profile } from "@/data/profile"

// Phone screen: a messaging-app style contact form.
export function ContactContent() {
  return (
    <div className="h-full flex flex-col bg-cream">
      <div className="flex justify-between px-4 pt-3 font-mono text-[10px] opacity-60">
        <span>9:41</span>
        <span>●●● 5G</span>
      </div>
      <div className="px-4 pt-3 pb-3 border-b-2 border-ink">
        <div className="text-[11px] font-mono uppercase tracking-widest opacity-60">Message</div>
        <div className="text-[20px] font-extrabold leading-tight">{profile.name}</div>
      </div>
      <div className="inworld-scroll flex-1 p-4 space-y-4">
        <ContactForm />
        <div className="flex justify-center gap-2 pt-1">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="paper-card rounded-full p-2"><FaGithub size={16} /></a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="paper-card rounded-full p-2"><FaLinkedinIn size={16} /></a>
          <a href={`mailto:${profile.email}`} aria-label="Email" className="paper-card rounded-full p-2"><FiMail size={16} /></a>
        </div>
      </div>
    </div>
  )
}
