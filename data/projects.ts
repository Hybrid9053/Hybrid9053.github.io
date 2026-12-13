/**
 * Curated project case studies (editorial source of truth).
 *
 * Honesty rules:
 *  - `status` reflects reality and matches the `status-*` topic vocabulary:
 *    stable | live | active | research | experimental | in-development (+ planned).
 *  - No claims of production traffic, revenue, users, profits or accepted papers unless verified.
 *  - `repo` is the name of a public repository under github.com/Hybrid9053. Tests check that it
 *    exists in data/github-snapshot.json, so a link is never invented.
 *  - `demoUrl` and `links` contain only URLs that were checked to work.
 *  - `screenshots` are real captures of the project; `media` lists screenshots still to come.
 */

export type ProjectStatus = "stable" | "live" | "active" | "research" | "experimental" | "in-development" | "planned";
export type ProjectCategory = "ai" | "mobile" | "web" | "software" | "security" | "fintech";
/** Whose project it is — keeps personal work, ZanHybrid work and academic work distinct. */
export type ProjectContext = "personal" | "zanhybrid" | "academic" | "client";

export const categoryLabels: Record<ProjectCategory, string> = {
  ai: "AI & ML",
  mobile: "Mobile",
  web: "Web",
  software: "Software",
  security: "Security",
  fintech: "Fintech",
};

export const statusLabels: Record<ProjectStatus, string> = {
  stable: "Stable",
  live: "Live",
  active: "Active",
  research: "Research",
  experimental: "Experimental",
  "in-development": "In development",
  planned: "Planned",
};

export const contextLabels: Record<ProjectContext, string> = {
  personal: "Personal project",
  zanhybrid: "ZanHybrid",
  academic: "Academic (SUZA)",
  client: "Client website",
};

export type Section = { heading: string; body?: string[]; bullets?: string[] };
export type ProjectLink = { label: string; href: string; kind: "release" | "demo" | "dataset" | "paper" | "kaggle" | "docs" };
export type Screenshot = { src: string; alt: string; width: number; height: number; caption?: string };

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  categories: ProjectCategory[];
  status: ProjectStatus;
  statusNote?: string;
  context: ProjectContext;
  problem: string;
  approach: string;
  /** What Ibrahim personally did. */
  contribution: string[];
  /** Linear workflow rendered as a flow diagram. Use " / " inside a step for parallel branches. */
  architecture?: { caption: string; steps: string[] };
  highlights: string[];
  sections: Section[];
  stack: string[];
  research?: { title: string; venue: string; status: string };
  /** Known security limitations, stated plainly. */
  securityNote?: string;
  screenshots: Screenshot[];
  media: string[];
  /** Public repository name under github.com/Hybrid9053, or null if not public. */
  repo: string | null;
  demoUrl: string | null;
  demoLabel?: string;
  links: ProjectLink[];
  related: string[];
  featured: boolean;
};

const GH = "https://github.com/Hybrid9053";

const list: Project[] = [
  {
    slug: "vdl",
    title: "VDL — Fast Video Downloader",
    tagline: "A download manager for videos, files and torrents on Android, desktop and the command line.",
    summary:
      "A batch download manager built on yt-dlp and aria2: paste or share many links, preview qualities and sizes, and let downloads pause, resume and recover on their own. One Python core powers an Android app, a desktop app and a CLI.",
    categories: ["mobile", "software"],
    status: "stable",
    statusNote:
      "Published on GitHub Releases (latest v3.0.0, December 2026) with signed APKs and checksums. Not distributed through Google Play.",
    context: "personal",
    problem:
      "Downloading many videos or files on a phone usually means one link at a time, failures on unstable connections and lost progress when the app is closed or the phone restarts.",
    approach:
      "A single Python download core (yt-dlp for media sites, aria2 for parallel and torrent downloads) shared by a Kivy interface packaged for Android with python-for-android, a desktop app and a command-line tool. Java components handle Android-specific work: the background download service, the built-in player and the in-app updater.",
    contribution: [
      "Sole developer and maintainer: product design, Python core, Kivy interface and Android (Java) integration",
      "Packaging for Android, Linux, Windows and macOS",
      "Automated tests and APK builds in GitHub Actions; signed releases with published checksums",
    ],
    architecture: {
      caption: "Download pipeline",
      steps: ["Pasted or shared links", "Preview & quality choice", "yt-dlp / aria2", "Size verification", "SQLite library", "Play, open or share"],
    },
    highlights: [
      "Batch downloads with per-link quality and size preview",
      "Pause, resume, automatic retry and recovery after restarts",
      "Built-in player with subtitles and Continue Watching (Android)",
      "In-app updater that checks checksum and signing key",
      "History stays on the device; nothing is sent anywhere",
    ],
    sections: [
      {
        heading: "Reliability",
        body: [
          "Downloads are designed to look after themselves: they keep running in the background, retry after temporary errors, wait for the connection instead of failing and continue after the app or phone restarts.",
        ],
        bullets: [
          "Every part is checked against its expected size before it is saved",
          "Resuming is offered only where it was tested to give an identical file",
          "Optional Wi-Fi-only mode and clear messages when storage is full",
        ],
      },
      {
        heading: "Release engineering",
        body: [
          "Each release is built by CI, signed with a fixed key and published with checksums. The Android app updates itself from GitHub Releases and verifies both the checksum and the signing key before installing, while keeping the user's library.",
        ],
      },
      {
        heading: "Responsible use",
        body: [
          "VDL is a general download tool. Users are responsible for respecting copyright and the terms of the sites they download from.",
        ],
      },
    ],
    stack: ["Python", "Kivy", "python-for-android", "Java", "yt-dlp", "aria2", "SQLite", "Media3 ExoPlayer", "GitHub Actions"],
    screenshots: [
      { src: "/projects/vdl/screens.png", alt: "VDL app screens: Collect, Activity and Library", width: 1350, height: 963, caption: "Collect, Activity and Library screens" },
    ],
    media: [],
    repo: "vdl",
    demoUrl: null,
    links: [{ label: "Download from GitHub Releases", href: `${GH}/vdl/releases/latest`, kind: "release" }],
    related: ["nightfall"],
    featured: true,
  },
  {
    slug: "nightfall",
    title: "NIGHTFALL",
    tagline: "A private personal assistant for Android.",
    summary:
      "A native Android assistant with a daily briefing, tasks, notes, reminders, automations and widgets. Everything is stored on the phone in an encrypted database; chat with Claude uses the user's own API key.",
    categories: ["mobile", "ai"],
    status: "active",
    statusNote:
      "v2.0.0 released on GitHub (December 2026) and in active development. The companion web platform (Next.js + Supabase) is in development.",
    context: "personal",
    problem:
      "Daily planning is scattered across separate apps for tasks, notes, reminders and calendars, and many assistants send personal data to cloud services by default.",
    approach:
      "A native Kotlin app that keeps all data on the device in an encrypted database with backups disabled. It goes online only for two things the user turns on: Claude chat (with the user's own Anthropic API key) and weather from Open-Meteo.",
    contribution: [
      "Sole developer: Android app design and implementation in Kotlin",
      "Privacy model and minimal-permission design",
      "Unit tests, signed releases with SHA-256 checksums and a published signing certificate",
    ],
    architecture: {
      caption: "Assistant data flow",
      steps: ["Widgets / voice / app", "Assistant core", "Encrypted local database", "Claude API / Open-Meteo (opt-in)"],
    },
    highlights: [
      "Daily briefing: weather, calendar, tasks and battery",
      "Tasks, notes, memories, reminders and automations",
      "Home-screen widgets and voice commands",
      "Claude chat with the user's own API key",
      "No microphone, contacts, SMS, location or storage permissions",
    ],
    sections: [
      {
        heading: "Privacy by design",
        body: [
          "Data never leaves the phone unless the user enables a feature that needs the network. Each permission is requested only when the related feature is first used, and the app explains what it is for.",
        ],
      },
      {
        heading: "Verifiable releases",
        body: [
          "Release APKs are published with SHA-256 checksums, and the SHA-256 of the official signing certificate is documented so anyone can confirm a download is genuine.",
        ],
      },
    ],
    stack: ["Kotlin", "Android 12+", "Encrypted local database", "Claude API", "Open-Meteo", "Next.js", "Supabase"],
    screenshots: [],
    media: ["Daily briefing", "Assistant chat"],
    repo: "NIGHTFALL",
    demoUrl: null,
    links: [{ label: "Releases on GitHub", href: `${GH}/NIGHTFALL/releases`, kind: "release" }],
    related: ["vdl", "ai-business-automation"],
    featured: true,
  },
  {
    slug: "industrial-anomaly-detection",
    title: "Industrial Anomaly Detection",
    tagline: "Machine learning that flags defective industrial components from images.",
    summary:
      "An end-to-end machine learning project on the MVTec AD benchmark, delivered as an interactive Streamlit app. A Random Forest baseline classifies component images as normal or anomalous; unsupervised detection and localisation is the ongoing research direction.",
    categories: ["ai"],
    status: "research",
    statusNote:
      "The public app is a supervised, image-level baseline (group project, SUZA Data Science Laboratory). A related demo paper is submitted, not yet accepted or published.",
    context: "academic",
    problem:
      "Visual inspection on production lines is repetitive and error-prone, and defects are rare, so there are very few labelled examples of what “bad” looks like.",
    approach:
      "Turn 3,260 MVTec AD images into a clean table of image-level features (colour statistics, brightness, contrast and edge density), compare Logistic Regression, Decision Tree and Random Forest on a stratified split, and choose the model by F1 on the anomalous class because the classes are imbalanced.",
    contribution: [
      "Member of Group 3 (SUZA Data Science Laboratory); maintains the public repository",
      "Group work covered data preparation, feature engineering, model comparison and the Streamlit app",
      "Continuing the work as research on unsupervised anomaly detection",
    ],
    architecture: {
      caption: "Baseline pipeline",
      steps: ["Input image", "128×128 resize", "9 image features", "Random Forest", "Anomaly probability", "Streamlit UI"],
    },
    highlights: [
      "Random Forest selected: F1 0.669 on the anomalous class",
      "Accuracy 0.853, precision 0.729, recall 0.618 on 652 test images",
      "Far fewer false alarms (36) than the other models",
      "Honest limitations and a responsible-use statement in the app",
    ],
    sections: [
      {
        heading: "Results",
        body: ["Test set: 652 images (495 normal, 157 anomalous)."],
        bullets: [
          "Random Forest — accuracy 0.853, precision 0.729, recall 0.618, F1 0.669",
          "Decision Tree — accuracy 0.715, precision 0.442, recall 0.707, F1 0.544",
          "Logistic Regression — accuracy 0.601, precision 0.352, recall 0.783, F1 0.486",
        ],
      },
      {
        heading: "Limitations",
        bullets: [
          "Global features, not deep image features, so small or subtle defects can be missed",
          "Image-level only: it does not show where the defect is",
          "Decision support only, never the sole basis for accepting or rejecting products",
        ],
      },
      {
        heading: "Research direction",
        body: [
          "The next step is unsupervised detection trained on defect-free images only, with pixel-level localisation, and measuring how detection quality trades off against model size and inference cost.",
        ],
      },
    ],
    stack: ["Python", "Scikit-learn", "OpenCV", "Pandas", "Streamlit", "SQLite", "MVTec AD"],
    research: {
      title: "industrialanomaly",
      venue: "7th Muslims in ML (MusIML) Workshop at NeurIPS 2026",
      status: "Submitted",
    },
    screenshots: [
      { src: "/projects/industrial-anomaly-detection/home.png", alt: "Streamlit app home page describing the problem and approach", width: 1400, height: 900, caption: "Home page" },
      { src: "/projects/industrial-anomaly-detection/model-performance.png", alt: "Model performance page comparing three models", width: 1400, height: 900, caption: "Model comparison" },
      { src: "/projects/industrial-anomaly-detection/dashboard.png", alt: "Data dashboard with dataset summary", width: 1400, height: 900, caption: "Data dashboard" },
    ],
    media: [],
    repo: "industrial_anomaly",
    demoUrl: null,
    links: [{ label: "MVTec AD dataset", href: "https://www.mvtec.com/company/research/datasets/mvtec-ad", kind: "dataset" }],
    related: ["ai-business-automation"],
    featured: true,
  },
  {
    slug: "ai-telecom-bot",
    title: "AI-Powered Telecom Bot",
    tagline: "Conversational bundle purchasing and cash-out for Tanzanian users.",
    summary:
      "A conversational, WhatsApp-oriented platform designed to simplify telecom bundle purchasing and cash-out operations for Tanzanian users.",
    categories: ["ai", "software", "fintech"],
    status: "in-development",
    statusNote:
      "Prototype stage. The current build runs against the AzamPay sandbox and simulates fulfilment; no live payments are processed.",
    context: "personal",
    problem:
      "Buying data bundles or moving mobile money usually means navigating long USSD menus or several separate apps. Many users would rather just say what they want — in Swahili, English or Sheng — and confirm.",
    approach:
      "A backend that turns a natural-language request into a structured, validated intent, quotes the price, triggers a payment request through a payment gateway, and tracks every transaction through to a confirmed or failed state.",
    contribution: ["Backend design and implementation", "Payment gateway integration (sandbox)", "Conversation and confirmation flow"],
    architecture: {
      caption: "Request lifecycle",
      steps: ["User", "WhatsApp", "Backend API", "Business Logic", "Payment Gateway / Telecom API", "Transaction Response"],
    },
    highlights: [
      "Intent parsing for Swahili, English and Sheng requests",
      "Payment request + webhook confirmation flow",
      "Explicit transaction state tracking",
      "Fallback behaviour when external services are unavailable",
    ],
    sections: [
      {
        heading: "Payment reliability",
        body: [
          "Money-moving systems are judged on their failure handling. Each purchase is modelled as a transaction with explicit states, and the gateway's asynchronous callback — not the initial request — is treated as the source of truth for whether a payment succeeded.",
        ],
        bullets: [
          "Webhook-driven confirmation instead of optimistic success",
          "Idempotent handling of repeated or delayed callbacks",
          "Clear separation between payment status and fulfilment status",
          "Server-side validation of amounts, phone numbers and products",
        ],
      },
      {
        heading: "API integration",
        body: [
          "The backend integrates the AzamPay payment gateway (sandbox) and is structured so mobile-money rails and telecom APIs sit behind their own adapters. That keeps business logic independent of any single provider.",
        ],
      },
      {
        heading: "User experience",
        body: [
          "The conversation always ends in an explicit confirmation step showing the product, amount, fee and total before any payment request is sent. WhatsApp is the target channel; the current prototype exposes the same flow through a web chat interface and REST API.",
        ],
      },
    ],
    stack: ["Node.js", "Express.js", "Fastify", "WhatsApp integration", "AzamPay", "Mobile money rails", "Telecom APIs", "Backend automation"],
    screenshots: [],
    media: ["Conversation flow", "Confirmation screen", "Transaction timeline"],
    repo: null,
    demoUrl: null,
    links: [],
    related: ["ai-business-automation", "zanexplore-api"],
    featured: true,
  },
  {
    slug: "zanexplore-api",
    title: "ZanExplore API",
    tagline: "A Spring Boot REST API for a Zanzibar tourism booking platform.",
    summary:
      "A Spring Boot and PostgreSQL REST API, with a plain HTML/JavaScript front end, for booking tours and services in Zanzibar: users, services, bookings, payments and reviews.",
    categories: ["software", "web"],
    status: "in-development",
    statusNote: "In development and not production-ready. See the security status below before reusing any of the code.",
    context: "personal",
    problem:
      "Local tour providers in Zanzibar often take bookings through informal messages, which makes availability, payments and reviews hard to track.",
    approach:
      "A layered Spring Boot application (controllers, services, repositories, JPA entities and DTOs) over PostgreSQL, with global exception handling, request validation, CORS configuration for a separate front end and OpenAPI documentation.",
    contribution: ["Backend design and implementation in Java / Spring Boot", "Database model and REST endpoints", "HTML/JavaScript front end"],
    architecture: {
      caption: "Request flow",
      steps: ["HTML / JS front end", "REST controllers", "Service layer", "Spring Data JPA", "PostgreSQL"],
    },
    highlights: [
      "REST resources for users, services, bookings, payments and reviews",
      "Global exception handling with clear error responses",
      "Swagger UI documentation via springdoc-openapi",
      "PostgreSQL and pgAdmin through Docker Compose",
      "Passwords stored as BCrypt hashes; database credentials read from a git-ignored .env file",
    ],
    sections: [
      {
        heading: "Roadmap",
        bullets: [
          "Add Spring Security with token authentication and role-based access",
          "Mobile-money payment integration",
          "Integration tests, then deployment",
        ],
      },
    ],
    stack: ["Java 21", "Spring Boot 3.5", "Spring Data JPA", "PostgreSQL", "Docker Compose", "springdoc-openapi", "JavaScript"],
    securityNote:
      "A December 2026 review found plain-text passwords and committed local development database credentials. Both are now fixed: passwords are hashed with BCrypt and credentials come from environment variables. The endpoints still have no authentication or access control, and the API is not deployed, so it is not ready for production use.",
    screenshots: [],
    media: ["API documentation (Swagger UI)", "Booking flow"],
    repo: "ZanExplore-api",
    demoUrl: null,
    links: [],
    related: ["zanzibar-wildtrails", "ai-telecom-bot"],
    featured: false,
  },
  {
    slug: "zanzibar-wildtrails",
    title: "Bennsayd Tour and Safaris Website",
    tagline: "A responsive website for a Zanzibar tour and safari agency.",
    summary:
      "A fast, responsive multi-page website for Bennsayd Tour and Safaris with tour listings, one-tap WhatsApp booking, a contact form and maps, hosted free on GitHub Pages.",
    categories: ["web"],
    status: "live",
    context: "client",
    problem:
      "Small tour agencies need a professional web presence that works well on phones and turns visitors into bookings, without the cost of a custom back end.",
    approach:
      "Plain HTML, CSS and JavaScript with no build step. Each tour has a WhatsApp link with a pre-filled booking message, the contact form sends email through Web3Forms, and the site is served by GitHub Pages.",
    contribution: ["Design and front-end development", "Responsive layouts for phones, tablets and desktops", "WhatsApp booking links and contact form integration"],
    highlights: [
      "Five pages: home, services and destinations, experience, about, contact",
      "WhatsApp booking with a pre-filled message per tour",
      "Contact form without a back end (Web3Forms)",
      "Embedded Google Maps and a light/dark theme",
    ],
    sections: [],
    stack: ["HTML", "CSS", "JavaScript", "Web3Forms", "GitHub Pages"],
    screenshots: [
      { src: "/projects/zanzibar-wildtrails/home.jpg", alt: "Bennsayd Tour and Safaris home page with an aerial photo of Stone Town", width: 1400, height: 900, caption: "Home page" },
      { src: "/projects/zanzibar-wildtrails/services.jpg", alt: "Services and destinations page listing Zanzibar tours", width: 1400, height: 900, caption: "Services & destinations" },
    ],
    media: [],
    repo: "zanzibar-wildtrails",
    demoUrl: "https://hybrid9053.github.io/zanzibar-wildtrails/",
    demoLabel: "Visit the live site",
    links: [],
    related: ["zanhybrid-website", "zanexplore-api"],
    featured: false,
  },
  {
    slug: "zanhybrid-website",
    title: "ZanHybrid Company Website",
    tagline: "The corporate website of ZanHybrid, Ibrahim's technology company.",
    summary:
      "A multi-page corporate website for ZanHybrid presenting its services (ICT, cloud, consulting and security), portfolio and contact options, with a Node.js/Express back end for contact form submissions.",
    categories: ["web"],
    status: "live",
    statusNote: "This is a ZanHybrid company project. Company enquiries go to ZanHybrid, not to this personal site.",
    context: "zanhybrid",
    problem: "A new technology company needs a clear, credible website that explains its services and makes it easy for businesses to get in touch.",
    approach:
      "A static multi-page site (home, about, services, portfolio, contact) with shared styles and scripts, plus an optional Node.js/Express server that stores contact form submissions.",
    contribution: ["Founder and developer of the website", "Information architecture, design and front-end development", "Express back end for the contact form"],
    highlights: ["Multi-page corporate site with a consistent gold theme", "Services, portfolio and contact pages", "Node.js/Express contact form back end", "Live at zanhybrid.co.tz"],
    sections: [],
    stack: ["HTML", "CSS", "JavaScript", "Node.js", "Express"],
    screenshots: [],
    media: [],
    repo: "zanhybrid-website",
    demoUrl: "https://zanhybrid.co.tz",
    demoLabel: "Visit zanhybrid.co.tz",
    links: [],
    related: ["zanzibar-wildtrails"],
    featured: false,
  },
  {
    slug: "obfuscated-vpn-architectures",
    title: "Obfuscated VPN Architectures",
    tagline: "Resilient, censorship-resistant communication by design.",
    summary:
      "Research and experimentation with multi-layer VPN architectures, protocol camouflage and dynamic transport fallback for censorship-resistant communications.",
    categories: ["security"],
    status: "research",
    statusNote: "Research & experimentation. Configurations and operational details are intentionally not published.",
    context: "personal",
    problem:
      "In restrictive network environments, standard VPN protocols are easily fingerprinted and blocked. People who depend on private, reliable communication need connections that stay up when individual transports are disrupted.",
    approach:
      "Treat connectivity as a layered system: an encrypted tunnel, a transport that blends in with ordinary traffic, and a controller that detects degraded paths and falls back to an alternative transport automatically.",
    contribution: ["Research, architecture design and lab experimentation"],
    architecture: {
      caption: "Conceptual layering",
      steps: ["Client", "Encrypted tunnel", "Camouflaged transport", "Fallback controller", "Exit infrastructure"],
    },
    highlights: [
      "Layered architecture separating encryption from transport",
      "Protocol camouflage concepts",
      "Dynamic transport fallback",
      "Threat-model-driven design",
    ],
    sections: [
      {
        heading: "Research objectives",
        bullets: [
          "Understand how traffic classification and protocol fingerprinting work",
          "Evaluate how layering affects resilience, latency and throughput",
          "Design fallback logic that recovers without user intervention",
        ],
      },
      {
        heading: "Security considerations",
        body: [
          "Obfuscation is not encryption, and resilience is not anonymity. The work keeps those properties separate, documents the threat model each layer addresses, and avoids relying on obscurity for confidentiality.",
          "This page intentionally contains no configurations, endpoints or operational instructions.",
        ],
      },
    ],
    stack: ["Network architecture", "VPN protocols", "Transport layers", "Linux", "Network analysis"],
    screenshots: [],
    media: ["Architecture diagram", "Fallback state machine"],
    repo: null,
    demoUrl: null,
    links: [],
    related: [],
    featured: true,
  },
  {
    slug: "algorithmic-trading-environments",
    title: "Algorithmic Trading Environments",
    tagline: "Evaluating open-source execution and backtesting stacks.",
    summary:
      "Evaluation and configuration of open-source algorithmic trading and backtesting environments, focused on execution architecture and testing discipline.",
    categories: ["software", "fintech"],
    status: "experimental",
    statusNote: "Engineering evaluation only. No live trading performance or profitability is claimed.",
    context: "personal",
    problem:
      "Trading frameworks differ widely in how they model orders, handle market data and separate backtesting from live execution. Choosing one without understanding those internals leads to strategies that look good in tests and behave differently in practice.",
    approach:
      "Set up and compare established open-source frameworks side by side, focusing on the engineering: data ingestion, order management, event loops and how faithfully backtests represent execution.",
    contribution: ["Framework setup, configuration and comparison"],
    architecture: {
      caption: "Evaluation pipeline",
      steps: ["Market data", "Strategy logic", "Order management", "Execution / Backtest engine", "Evaluation"],
    },
    highlights: [
      "Side-by-side framework evaluation",
      "Order management and execution modelling",
      "WebSocket market-data concepts",
      "Backtesting methodology and pitfalls",
    ],
    sections: [
      {
        heading: "Frameworks evaluated",
        bullets: [
          "Backtrader — Python event-driven backtesting",
          "Freqtrade — strategy bot framework with dry-run mode",
          "QuantConnect LEAN — multi-asset algorithmic trading engine",
        ],
      },
      {
        heading: "Engineering focus",
        body: [
          "The interest is architecture rather than returns: how each engine structures its event loop, models fills and slippage, integrates streaming data, and keeps strategy code testable.",
        ],
      },
    ],
    stack: ["Python", "Backtrader", "Freqtrade", "QuantConnect LEAN", "WebSockets", "Order management", "Backtesting"],
    screenshots: [],
    media: ["Backtest report", "Architecture comparison"],
    repo: null,
    demoUrl: null,
    links: [],
    related: ["ai-telecom-bot"],
    featured: false,
  },
  {
    slug: "ai-business-automation",
    title: "AI Business Automation",
    tagline: "Assistants, RAG and workflows for everyday business operations.",
    summary:
      "A case-study slot for AI business assistants, retrieval-augmented generation, intelligent document processing, lead management and workflow automation.",
    categories: ["ai", "software"],
    status: "experimental",
    statusNote: "In development / experimentation. Details will be published as working implementations are completed.",
    context: "personal",
    problem:
      "Small businesses spend a large share of their time answering repeated questions, processing documents and following up on leads — work that is structured enough to automate but varied enough to need language understanding.",
    approach:
      "Combine retrieval over a business's own documents with an LLM, then connect the output to real workflows — CRMs, email and messaging — through an orchestration layer, with local models where data privacy matters.",
    contribution: ["Architecture and prototyping"],
    architecture: {
      caption: "Reference architecture",
      steps: ["Documents & data", "Ingestion + embeddings", "Vector store", "LLM (local / cloud)", "Workflow automation"],
    },
    highlights: [
      "Retrieval-augmented generation over private documents",
      "Local models via Ollama for privacy-sensitive data",
      "Workflow automation with n8n",
      "API-first backend with FastAPI",
    ],
    sections: [
      {
        heading: "Planned capabilities",
        bullets: [
          "Business assistants grounded in company knowledge",
          "Intelligent document processing and extraction",
          "Lead capture, qualification and follow-up",
          "Event-driven workflow automation",
        ],
      },
    ],
    stack: ["Python", "FastAPI", "Ollama", "PostgreSQL", "Vector databases", "n8n", "LLM APIs"],
    screenshots: [],
    media: ["Assistant interface", "Workflow diagram"],
    repo: null,
    demoUrl: null,
    links: [],
    related: ["nightfall", "ai-telecom-bot"],
    featured: false,
  },
];

/** Projects in display order with a two-digit index ("01", "02", …). */
export const projects = list.map((p, i) => ({ ...p, index: String(i + 1).padStart(2, "0") }));
export type IndexedProject = (typeof projects)[number];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
export const featuredProjects = () => projects.filter((p) => p.featured);
export const repoUrl = (repo: string) => `${GH}/${repo}`;
