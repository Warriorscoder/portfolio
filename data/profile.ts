export const profile = {
  name: "Aniket Bharane",
  title: "Software Engineer",
  bio: "I build full-stack products: React and Next.js frontends, Python and FastAPI backends, and the data and infrastructure underneath them.",
  email: "aniketbharane2004@gmail.com",
  github: "https://github.com/Warriorscoder",
  linkedin: "https://www.linkedin.com/in/aniket-bharane/",
}

// Drop the latest resume at public/resume.pdf; the download tab appears automatically.
export const RESUME_PATH = "/resume.pdf"

export interface Education {
  school: string
  program: string
  years: string
  score?: string
}

export const education: Education[] = [
  {
    school: "Indian Institute of Information Technology, Kota (IIIT Kota)",
    program: "B.Tech in Computer Science & Engineering",
    years: "2022–2026",
  },
  {
    school: "Deogiri College",
    program: "Senior Secondary (PCM)",
    years: "2020–2022",
    score: "Percentage: 80%",
  },
]
