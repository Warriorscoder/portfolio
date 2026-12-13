"use client"

import { useStore } from "@/store/useStore"
import { motion, AnimatePresence } from "framer-motion"
import { FiArrowLeft } from "react-icons/fi"
import { profile } from "@/data/profile"
import { MUSIC_TRACKS } from "@/data/music"

const SECTIONS = ["Home", "About", "Experience", "Skills", "Projects", "Resume", "Contact"]

export default function HUD() {
  const activeSection = useStore((state) => state.activeSection)
  const setActiveSection = useStore((state) => state.setActiveSection)
  const cameraTarget = useStore((state) => state.cameraTarget)
  const setCameraTarget = useStore((state) => state.setCameraTarget)
  const musicTrack = useStore((state) => state.musicTrack)

  const inRoom = cameraTarget === "ROOM"

  return (
    <div className="fixed inset-0 pointer-events-none z-50 p-4 sm:p-6 flex flex-col justify-between text-ink">
      {/* Top bar */}
      <div className="flex justify-between items-start gap-4">
        <div className="flex flex-col items-start gap-3">
          <div className="paper-card rounded-lg px-3 py-2 font-mono text-[11px] uppercase tracking-widest leading-relaxed">
            {profile.name}
            <br />
            <span className="opacity-60">Portfolio // 2026</span>
          </div>

          {/* Back to room (Esc also works) */}
          <AnimatePresence>
            {!inRoom && (
              <motion.button
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                onClick={() => setCameraTarget("ROOM")}
                className="paper-card pointer-events-auto rounded-lg px-3 py-2 bg-coral font-mono text-[11px] uppercase tracking-widest inline-flex items-center gap-2 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <FiArrowLeft /> Back <span className="hidden sm:inline opacity-60">(Esc)</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col items-end gap-3">
          <div className="paper-card rounded-lg px-3 py-2 font-mono text-[11px] uppercase tracking-widest">
            {profile.title}
          </div>

          {/* Now playing (headphones music) */}
          <AnimatePresence>
            {musicTrack > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="paper-card rounded-lg px-3 py-2 bg-mustard font-mono text-[10px] uppercase tracking-widest"
              >
                ♪ Track {musicTrack} / {MUSIC_TRACKS.length}
                <span className="hidden sm:inline opacity-70"> · click headphones to skip</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation (room view only) */}
      <AnimatePresence>
        {inRoom && (
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute paper-card rounded-lg pointer-events-auto flex overflow-x-auto
              left-4 right-4 bottom-4 flex-row
              sm:left-auto sm:bottom-auto sm:right-6 sm:top-1/2 sm:-translate-y-1/2 sm:flex-col sm:py-2 sm:overflow-visible"
          >
            {SECTIONS.map((section) => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={`shrink-0 px-3 py-2 sm:px-4 sm:py-1.5 sm:text-right font-mono text-[11px] uppercase tracking-widest transition-colors ${
                  (activeSection ?? "Home") === section ? "bg-mustard font-bold" : "hover:bg-cream"
                }`}
              >
                {section}
              </button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Bottom hints (on phones the nav row takes this spot) */}
      {inRoom && (
        <div className="hidden sm:flex justify-between items-end gap-4 font-mono text-[10px] uppercase tracking-widest">
          <span className="paper-card rounded-md px-2 py-1">Click objects to explore</span>
          <span className="paper-card rounded-md px-2 py-1">Click the window to change time</span>
        </div>
      )}
      {activeSection === "Skills" && !inRoom && (
        <div className="self-center paper-card rounded-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest">
          Hover or tap a key
        </div>
      )}
    </div>
  )
}
