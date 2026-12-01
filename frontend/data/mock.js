// Mock data for JAQYI website

export const heroData = {
  company: "JAQYI",
  badge: "Software Product Company",
  tagline: "We build software that solves real problems",
  description: "JAQYI designs, ships and runs its own software products — honest tools at a fair price. Our first product is Doott, a 43.9M+ B2B contact database with lifetime access for a one-time ₹179.",
  cta: {
    primary: { label: "Explore Doott", href: "/products/doott" },
    secondary: { label: "All products", href: "/products" }
  }
};

export const portfolioData = {
  title: "Our Work",
  subtitle: "From autonomous AI agents to live SaaS platforms — every project is built with precision and shipped with pride.",
  portfolioUrl: "https://jaqyi-portfolio.vercel.app",
  projects: [
    // ── Video Projects (shown first) ──────────────────────────────────────
    {
      id: 9,
      name: "Suraksha — Safety Platform",
      category: "Personal Project · Live Site",
      description: "Real-time safety insights platform helping users make informed decisions in unfamiliar locations. Fully deployed and live in production.",
      image: "https://images.unsplash.com/photo-1557597774-9d475d5a31c7?w=800&q=80",
      hasVideo: true,
      videoUrl: "/videos/projects/suraksha.mp4",
      liveUrl: "https://suraksha.site",
      stack: ["Web App", "Real-time Data", "Location Intelligence"],
    },
    {
      id: 12,
      name: "Ahri — AI HR Agent (SaaS)",
      category: "AI SaaS Product",
      description: "AI-powered HR SaaS agent automating resume shortlisting and answering HR queries — a virtual extension of any HR team.",
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80",
      hasVideo: true,
      videoUrl: "/videos/projects/ahri.mp4",
      liveUrl: null,
      stack: ["AI Agent", "SaaS", "Resume Parsing", "NLP"],
    },
    {
      id: 10,
      name: "Aitextify — AI Image Q&A",
      category: "Vision AI Product",
      description: "Upload any image and ask anything about it. Computer vision meets natural language in a clean, conversational web interface.",
      image: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&q=80",
      hasVideo: true,
      videoUrl: "/videos/projects/aitextify.mp4",
      liveUrl: null,
      stack: ["Vision AI", "Computer Vision", "NLP"],
    },
    {
      id: 11,
      name: "Meditative Wing — Wellness Blog",
      category: "Content Website",
      description: "A serene blog platform dedicated to meditation and mindfulness, guiding readers toward calm and inner peace.",
      image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80",
      hasVideo: true,
      videoUrl: "/videos/projects/medatitive_wing.mp4",
      liveUrl: null,
      stack: ["Blog Platform", "Modern Web", "Responsive Design"],
    },
    // ── AI Agent Projects ──────────────────────────────────────────────────
    {
      id: 1,
      name: "Agent-1: Field Ops Agent",
      category: "CouldYou · AI Automation",
      description: "24/7 autonomous n8n agent ingesting WhatsApp field reports via AI, syncing tasks to Monday.com & Google Sheets, and firing HTML email alerts for critical updates.",
      image: "https://images.unsplash.com/photo-1577563908411-5077b6dc7624?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: null,
      stack: ["n8n", "GPT-4o-mini", "Twilio", "Monday.com"],
    },
    {
      id: 2,
      name: "Agent-2: Growth & Outreach",
      category: "CouldYou · Lead Generation",
      description: "Daily pipeline scraping Instagram, Facebook, Google & DuckDuckGo for NGO leads, enriching 30+ fields, and generating personalized B2B emails via GPT-4o-mini.",
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: null,
      stack: ["n8n", "Apify", "GPT-4o-mini", "Gmail API"],
    },
    {
      id: 3,
      name: "Agent-3: WhatsApp PM Agent",
      category: "CouldYou · Project Management",
      description: "Conversational WhatsApp agent that turns natural language messages into Monday.com tasks, with auto-assignment, overdue alerts, and daily executive summaries.",
      image: "https://images.unsplash.com/photo-1611746872915-64382b5c76da?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: null,
      stack: ["n8n", "Monday.com API", "GPT-4o-mini", "WhatsApp"],
    },
    {
      id: 4,
      name: "Agent-4: Academic Scraper",
      category: "CouldYou · Research Intelligence",
      description: "Crawls PubMed, WHO IRIS, ResearchGate, and SCIRP in parallel, enriches author contacts via PeopleDataLabs & Hunter.io, and fires Telegram alerts.",
      image: "https://images.unsplash.com/photo-1532094349884-543559fee2c4?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: null,
      stack: ["n8n", "Apify", "PeopleDataLabs", "Hunter.io"],
    },
    // ── Platform Projects ─────────────────────────────────────────────────
    {
      id: 5,
      name: "Florida Contractor Scraper",
      category: "Lead Gen Platform",
      description: "Full-stack web app discovering drywall contractor leads across 6 Florida metros — validated against DBPR's 266K license CSV, enriched via Apollo.io.",
      image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: "https://contractor-scraper-api-xxx-uc.a.run.app",
      stack: ["FastAPI", "React", "Apify", "Apollo.io"],
    },
    {
      id: 7,
      name: "Keli Sensing Sales Agent",
      category: "Keli Sensing · B2B Sales Platform",
      description: "Autonomous sales intelligence platform for the robotics sensor industry — scrapes news, finds decision-makers, drafts GPT-4o cold emails, and scores leads across 5 dimensions.",
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: null,
      stack: ["Node.js", "React", "GPT-4o", "Apollo.io"],
    },
    {
      id: 6,
      name: "Tennessee Scraper Upgrade",
      category: "Platform Expansion · Architecture",
      description: "Technical spec expanding the contractor scraper platform to Tennessee with YAML config, vendor scraper mode, 3-layer lumber filtering, and multi-tenant isolation.",
      image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: null,
      stack: ["FastAPI", "YAML Config", "Google Geocoding"],
    },
    {
      id: 8,
      name: "Spa Booking App Proposal",
      category: "Mobile App · iOS & Android",
      description: "Full-featured spa booking mobile app for iOS & Android backed by an Express REST API, Razorpay payments, Firebase FCM, and a React Admin dashboard.",
      image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
      hasVideo: false,
      videoUrl: null,
      liveUrl: null,
      stack: ["React Native", "Express", "PostgreSQL", "Razorpay"],
    },
  ]
};


export const aboutData = {
  title: "Make it the best version of what it can be",
  mission: "JAQYI is a software product company. We find problems we see everywhere, then build, ship and run the software that solves them — starting with Doott. Every product is built by a small senior team, priced fairly and improved continuously.",
  values: [
    {
      title: "Quality First",
      description: "No shortcuts. No compromises. Only software we're proud to sign."
    },
    {
      title: "Real Problems First",
      description: "We build for problems we have hit ourselves, not for trends."
    },
    {
      title: "Fair Pricing",
      description: "Honest, simple pricing. No per-seat traps or surprise renewals."
    }
  ],
  stats: [
    { label: "Contacts in Doott", value: "43.9M+" },
    { label: "Projects Shipped", value: "50+" },
    { label: "Team Members", value: "5+" },
    { label: "Years Building Software", value: "7+" }
  ]
};

export const contactData = {
  title: "Get in Touch",
  subtitle: "Questions about Doott, support, partnerships or a problem you think deserves a product? We'd love to hear from you.",
  email: "akshat@jaqyi.com",
  phone: "+91 9109621850",
  address: "Industrial Estate , Sector-C , Indore , MP , India",
  socials: [
    { name: "LinkedIn", url: "https://www.linkedin.com/company/jaqyi/", icon: "Linkedin" },
    { name: "Twitter", url: "https://x.com/jaqyi_com?s=21", icon: "Twitter" },
  ]
};
