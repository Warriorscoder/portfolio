export type SkillGroup = "frontend" | "backend" | "data" | "devops"

export interface Skill {
  name: string
  // Keycap label; keep to ~6 characters.
  short: string
  group: SkillGroup
  description: string
}

export const SKILL_GROUP_LABELS: Record<SkillGroup, string> = {
  frontend: "Frontend",
  backend: "Backend",
  data: "Data",
  devops: "DevOps & Tools",
}

// Order matters: skills fill the keyboard left-to-right, top row first.
export const skills: Skill[] = [
  // Frontend
  { name: "Next.js", short: "Next", group: "frontend", description: "Primary framework. Applied at Pipeline AI for dashboard features, and built Glaro (glaro.org)." },
  { name: "React", short: "React", group: "frontend", description: "Core frontend engine. Standardized modular layouts and custom hook lifecycles." },
  { name: "TypeScript", short: "TS", group: "frontend", description: "Type-safety foundation. Enforced safe API data structures across all commercial systems." },
  { name: "JavaScript", short: "JS", group: "frontend", description: "The language under everything on the web, from DOM work to Node services." },
  { name: "Redux", short: "Redux", group: "frontend", description: "Global state control. Used to coordinate multi-layer user preferences and dashboard parameters." },
  { name: "TanStack Query", short: "Query", group: "frontend", description: "Advanced server cache management. Standardized paginated queries and loader controls at Pipeline AI." },
  { name: "Tailwind CSS", short: "TW", group: "frontend", description: "Utility-first styling system for fast, consistent, responsive layouts." },
  { name: "HTML", short: "HTML", group: "frontend", description: "Semantic, accessible markup as the base of every interface." },
  { name: "CSS", short: "CSS", group: "frontend", description: "Layout, animation and responsive design without leaning on a framework." },
  { name: "Three.js / R3F", short: "3JS", group: "frontend", description: "3D on the web. This very room is built with React Three Fiber." },
  { name: "Zustand", short: "Zust", group: "frontend", description: "Lightweight state store. Drives the camera, lighting and interaction state in this room." },
  { name: "Framer Motion", short: "Motion", group: "frontend", description: "Declarative UI animation for transitions and micro-interactions." },

  // Backend
  { name: "Python", short: "Py", group: "backend", description: "Go-to backend and scripting language for APIs, workers and data jobs." },
  { name: "FastAPI", short: "Fast", group: "backend", description: "High-performance Python backend server. Structured background scraping tasks and database APIs." },
  { name: "Flask", short: "Flask", group: "backend", description: "Minimal Python web framework for small services and APIs." },
  { name: "Express", short: "Expr", group: "backend", description: "JavaScript routing server. Programmed job-seeking networks and payment hooks." },
  { name: "Node.js", short: "Node", group: "backend", description: "JavaScript runtime for servers, tooling and scripts." },
  { name: "Celery", short: "Celery", group: "backend", description: "Distributed task queue for background jobs and scheduled work." },
  { name: "REST APIs", short: "REST", group: "backend", description: "Designing clean, versioned HTTP APIs with clear contracts." },
  { name: "SuperTokens", short: "SToken", group: "backend", description: "Open-source authentication: sessions, sign-in flows and user management." },
  { name: "JWT / RBAC", short: "RBAC", group: "backend", description: "Token-based auth and role-based access control for multi-role apps." },
  { name: "Pydantic", short: "Pydnt", group: "backend", description: "Typed data validation and settings for Python services." },
  { name: "Azure", short: "Azure", group: "backend", description: "Microsoft's cloud platform for hosting, running and scaling backend services." },
  { name: "Azure AI Foundry", short: "Fndry", group: "backend", description: "Building, deploying and managing AI models and agents on Azure." },
  { name: "AI Automation", short: "AIAuto", group: "backend", description: "LLM-driven workflows that take repetitive business processes off people's plates." },
  { name: "Browser Use", short: "BrwUse", group: "backend", description: "AI browser automation: agents that navigate and act on websites by themselves." },
  { name: "Graphiti + Neo4j", short: "Neo4j", group: "backend", description: "Temporal knowledge graphs for AI agent memory, stored in Neo4j." },
  { name: "RB2B Pixel", short: "RB2B", group: "backend", description: "Website visitor identification pixel that turns anonymous B2B traffic into leads." },

  // Data
  { name: "PostgreSQL", short: "PG", group: "data", description: "Relational data core. Built optimized tables with JSONB flags and security indices." },
  { name: "MongoDB", short: "Mongo", group: "data", description: "NoSQL document hub. Configured dynamic profiles and unstructured ERP indices." },
  { name: "Redis", short: "Redis", group: "data", description: "In-memory caching and queues. Layered caching to speed up search and filtering." },
  { name: "Supabase", short: "Supa", group: "data", description: "Serverless identity & database backend. Deployed encrypted sessions and role authentication." },
  { name: "SQL", short: "SQL", group: "data", description: "Writing and tuning queries, indexes and schemas by hand." },
  { name: "SQLAlchemy", short: "SQLA", group: "data", description: "Python ORM and query builder for relational databases." },

  // DevOps & Tools
  { name: "Docker", short: "Docker", group: "devops", description: "Containerizing services for consistent local and production environments." },
  { name: "Cloudflare Workers", short: "CF Wkr", group: "devops", description: "Serverless functions at the edge, close to users." },
  { name: "Git", short: "Git", group: "devops", description: "Version control, branching workflows and clean history." },
  { name: "GitHub", short: "GitHub", group: "devops", description: "Code review, pull requests and collaboration." },
  { name: "Vercel", short: "Vercel", group: "devops", description: "Deploying and previewing Next.js apps." },
  { name: "Linux", short: "Linux", group: "devops", description: "Day-to-day shell work and server administration." },
  { name: "Nginx", short: "Nginx", group: "devops", description: "Reverse proxying and serving apps in production." },
  { name: "AWS", short: "AWS", group: "devops", description: "Cloud infrastructure for hosting, storage and compute." },
  { name: "CI/CD", short: "CI/CD", group: "devops", description: "Automated build, test and deploy pipelines." },
  { name: "Postman", short: "Postmn", group: "devops", description: "Exploring, testing and documenting APIs." },
  { name: "Figma", short: "Figma", group: "devops", description: "Turning designs into production UI, Figma to code." },
  { name: "Resend", short: "Resend", group: "devops", description: "Transactional email. Powers the contact form on this site." },
]
