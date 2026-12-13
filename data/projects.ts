export type ProjectCategory = "product" | "freelance";

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  product: "Projects",
  freelance: "Freelance",
};

export interface Project {
  id: number;
  title: string;
  category: ProjectCategory;
  description: string;
  videoPreview: string;
  videoFull?: string;
}

export interface ProjectDetails {
  id: number;
  title: string;
  date?: string;
  link?: string;
  github?: string;
  techStack: string[];

  overview: string;
  workflow: string[];
  optimizations: string[];

  // Rich extensions
  problemStatement?: string;
  solution?: string;
  features?: { title: string; items: string[] }[];
  hldImage?: string;
  databaseDesign?: { table: string; fields: string[]; description?: string }[];
  challengesSolved?: string[];
  businessImpact?: string[];
  futureRoadmap?: { phase: string; items: string[] }[];
}

export const projectDetails: ProjectDetails[] = [
  {
    id: 3,
    title: "Glaro: AI-Assisted Shopify Lead Generator",
    date: "Mar 2026",
    link: "https://glaro.org",
    techStack: [
      "Next.js",
      "FastAPI",
      "TypeScript",
      "Python",
      "Playwright",
      "PostgreSQL",
      "Redis",
      "Celery",
      "Tailwind CSS",
      "Supabase"
    ],
    overview:
      "Glaro (glaro.org) is a highly scalable lead intelligence platform that discovers, analyzes, and categorizes Shopify stores using publicly available ecommerce data. By extracting storefront metadata and running it through a rule-based intelligence engine, the system generates deep business signals (e.g. missing marketing tools, weak social presence) to provide agencies and startups with high-potential B2B lead segments.",
    problemStatement:
      "Sales teams, agencies, and Shopify app developers waste massive hours manually searching, browsing, and researching e-commerce stores to find potential leads. Existing solutions either provide static, outdated databases, focus exclusively on generic contact lists, or charge exorbitant prices that are out of reach for smaller agencies and startups.",
    solution:
      "A complete pipeline that automated Shopify store discovery, extracts rich storefront metadata, derives actionable business signals via an intelligent engine, organizes stores into highly targeted segments, and enables seamless lead search, preview, and CSV purchases.",
    workflow: [
      "Automated Store Discovery: Leverages custom scraping workflows and Playwright browsers to dynamically discover active Shopify domains.",
      "Metadata Extraction: Gathers crucial public storefront information including product catalogs, themes, social media handles, and installed technologies.",
      "Signal Generation: Runs rule-based evaluations to flag strategic issues like missing email marketing, poor trust signals, or lacking review widgets.",
      "Enrichment & Storage: Normalizes and writes high-value parsed leads to PostgreSQL databases for instant searchability."
    ],
    optimizations: [
      "Distributed Task Processing: Used Celery workers paired with Redis message queues to scale scraping and processing pipelines independently.",
      "Anti-Bot Workflows: Integrated browser proxy rotation and custom headless Playwright routines to avoid rate limits and capture dynamic scripts.",
      "Smart Signal Engine: Devised a deterministic, rule-based reasoning engine that maps technological gaps into structured opportunity flags.",
      "Faceted Query Caching: Layered Redis memory caching to speed up user searches and segmented filtering operations by ~85%."
    ],
    features: [
      {
        title: "Lead Discovery",
        items: [
          "Shopify storefront detection and domain indexing",
          "Comprehensive store metadata extraction (URLs, countries, product counts)",
          "Deep product catalog analysis",
          "Publicly available contact information scraping"
        ]
      },
      {
        title: "Signal Engine",
        items: [
          "Missing Email Marketing: Alerts if no Klaviyo/marketing tools are detected",
          "Low Trust Indicators: Flags stores lacking customer review systems",
          "Weak Social Presence: Identifies missing social profile networks",
          "Optimization Opportunities: Detects outdated themes and slow loading frameworks"
        ]
      },
      {
        title: "Lead Marketplace",
        items: [
          "Granular niche, country, and signal-based filtering",
          "Secure lead list preview portal",
          "On-demand CSV exports"
        ]
      },
      {
        title: "Authentication & Payments",
        items: [
          "Secure user sign-up and authentication",
          "Stripe payments integrated for custom list purchases",
          "Purchase validation and secure download keys"
        ]
      }
    ],
    hldImage: "/shopify-lead-generator-hld.png",
    databaseDesign: [
      {
        table: "users",
        fields: ["id (UUID)", "email (VARCHAR)", "created_at (TIMESTAMP)", "tier (VARCHAR)"],
        description: "Stores user accounts, subscription tiers, and overall platform access privileges."
      },
      {
        table: "stores",
        fields: ["id (INT)", "store_url (VARCHAR)", "store_name (VARCHAR)", "country (VARCHAR)", "product_count (INT)", "theme (VARCHAR)", "social_links (JSONB)", "scraped_at (TIMESTAMP)"],
        description: "Contains raw scraped store metadata and technical footprints extracted from storefronts."
      },
      {
        table: "leads",
        fields: ["id (INT)", "store_id (INT)", "signals (JSONB)", "classification (VARCHAR)", "is_high_potential (BOOLEAN)", "updated_at (TIMESTAMP)"],
        description: "Holds the derived business signals (e.g., Klaviyo missing, review system absent) mapped to specific stores."
      },
      {
        table: "purchases",
        fields: ["id (UUID)", "user_id (UUID)", "lead_segment_filters (JSONB)", "amount_paid (INT)", "download_token (VARCHAR)", "purchased_at (TIMESTAMP)"],
        description: "Tracks transactions, purchased lists, and lists available for download."
      }
    ],
    challengesSolved: [
      "Data Standardization: Deployed robust sanitization layers that normalize storefront fields collected from highly diverse layouts and themes.",
      "Lead Quality Control: Implemented signal filtering algorithms that reject low-value, inactive, or password-protected pages to deliver only premium leads.",
      "Scalability Design: Built a clear pathway for scheduled automated crawls, message queues, and future AI-driven scoring."
    ],
    businessImpact: [
      "Eliminates hours of manual market research for agencies and SaaS sales teams, transforming manual scraping into clicks.",
      "Provides highly qualified niche business opportunities rather than raw, noisy databases.",
      "Lays out a scalable SaaS architecture covering scraping, caching, secure backend retrieval, and premium payment flow."
    ],
    futureRoadmap: [
      {
        phase: "Phase 2: Automation & Freshness",
        items: [
          "Fully automated scraping pipelines with scheduled recurring intervals",
          "Incremental crawl updates and lead freshness score tracking",
          "Advanced rabbitmq/celery queue throttling and worker scaling"
        ]
      },
      {
        phase: "Phase 3: AI Intelligence",
        items: [
          "AI-powered lead capability scoring and high-conversion opportunity ranking",
          "Natural language semantic search for leads (e.g. 'Stores selling makeup in France lacking reviews')",
          "Store intelligence dashboards and automated pitch generator integration"
        ]
      }
    ]
  },
  {
    id: 4,
    title: "Essential Home Upgrades",
    link: "https://essentialhomeupgrades.ca/",
    techStack: ["Next.js", "Contact form", "Email notifications", "Excel lead log", "SEO", "Google Business Profile"],
    overview:
      "Freelance build for a home improvement and energy company serving Nova Scotia and New Brunswick (heat pumps, solar, electrical, windows, roofing). I built the whole website, wired its contact form so every lead sends an email notification and lands as a row in an Excel sheet, handled the on-page SEO, and registered the business on Google.",
    workflow: [
      "Website: designed and built the marketing site and service pages with Next.js.",
      "Lead capture: contact form submissions trigger an email notification to the owner and are logged to an Excel sheet.",
      "SEO: on-page SEO so the services show up for local searches.",
      "Google presence: registered and set up the business on Google so it appears in Search and Maps.",
    ],
    optimizations: [],
  }
];

export const projects: Project[] = [
  {
    id: 3,
    title: "Glaro",
    category: "product",
    description:
      "AI-assisted Shopify lead generator (glaro.org): discovers Shopify stores, parses public metadata, and runs an intelligence engine to surface actionable leads (e.g. stores missing email marketing or reviews).",
    videoPreview: "/shopify-lead-generator-hld.png",
    videoFull: "/shopify-lead-generator-hld.png"
  },
  {
    id: 4,
    title: "Essential Home Upgrades",
    category: "freelance",
    description:
      "Freelance website for a home improvement company (essentialhomeupgrades.ca): contact form leads trigger an email notification and an Excel entry, plus SEO and Google business registration.",
    videoPreview: "",
  }
];
