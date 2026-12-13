import Link from "next/link"
import { FiHome } from "react-icons/fi"

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-sage">
      <div className="paper-card max-w-sm w-full rounded-2xl p-8 text-center space-y-5">
        <h1 className="text-6xl font-extrabold tracking-tighter">404</h1>
        <p className="text-sm leading-relaxed">
          This room doesn&apos;t exist. Let&apos;s head back to the desk.
        </p>
        <Link
          href="/"
          className="paper-card bg-mustard inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-wider active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <FiHome size={14} /> Back to the room
        </Link>
      </div>
    </div>
  )
}
