"use client"

import { useState, FormEvent } from "react"

const fieldClass =
  "w-full bg-paper border-2 border-ink rounded-lg px-3 py-2 text-[14px] text-ink placeholder-ink/40 focus:outline-none focus:bg-white"

export default function ContactForm() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)
    setError(null)

    const form = e.currentTarget
    const formData = new FormData(form)

    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message"),
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        throw new Error("Failed to send message")
      }

      form.reset()
      setSuccess(true)
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input name="name" required placeholder="Your name" className={fieldClass} />
      <input name="email" type="email" required placeholder="you@email.com" className={fieldClass} />
      <textarea name="message" rows={5} required placeholder="Say hi, pitch a project…" className={`${fieldClass} resize-none`} />

      <button
        type="submit"
        disabled={loading}
        className="paper-card bg-coral rounded-lg py-2.5 text-[13px] font-bold uppercase tracking-wider active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60 cursor-pointer"
      >
        {loading ? "Sending…" : "Send message"}
      </button>

      {success && <p className="text-[12px] font-semibold text-teal">Sent! I&apos;ll reply soon.</p>}
      {error && <p className="text-[12px] font-semibold text-coral">{error}</p>}
    </form>
  )
}
