// WEFIK's own products. One entry per landing page at /products/[slug].
// Copy describes what each product does; no invented usage numbers,
// prices or ratings. Real logos and screenshots live in
// public/products/<slug>/ and come from each product's own repository
// (brand folders, store listings); the WEFIK HRMS, ZuEat and WeFu marks were
// drawn for this site. `logo` is shown on a white app-icon tile;
// `logoFit: "full"` is for icons that are already a full square tile.
// Products without a `logo` keep the gradient glyph tile.

export const PRODUCTS = [
  {
    slug: "kuracode",
    name: "Kuracode",
    icon: "puzzle",
    logo: "/products/kuracode/logo.svg",
    screenshots: [
      {
        src: "/products/kuracode/screenshot-1.webp",
        width: 1364,
        height: 654,
        alt: "Kuracode web app: saved code snippets with tags, search and one-click copy",
      },
    ],
    // Free to use, per the product itself (its official social card says "Free browser extension for Chrome, Edge and Firefox").
    free: true,
    color: ["#7c3aed", "#c084fc"],
    category: "Productivity Tools",
    schemaCategory: "BrowserApplication",
    platforms: ["Browser extensions", "Web apps"],
    tagline: "Productivity extensions and web apps for everyday work.",
    headline: "Small tools that save time every day",
    metaTitle: "Kuracode — Productivity Browser Extensions & Web Apps",
    metaDescription:
      "Kuracode by WEFIK is a collection of productivity-focused browser extensions and web applications that simplify everyday digital workflows.",
    keywords: [
      "Kuracode",
      "productivity browser extensions",
      "productivity web apps",
      "chrome extensions for productivity",
      "workflow tools",
    ],
    cta: { label: "Explore Kuracode", url: "https://app.genioussonu.me/" },
    story: [
      "Kuracode started from a simple observation: most of the time lost online goes into small, repetitive tasks. Copying, formatting, switching tabs and hunting for the right tool add up to hours every week.",
      "So we built a growing collection of focused browser extensions and web apps, each designed to do one job quickly and stay out of your way.",
    ],
    purpose:
      "To give people simple, reliable tools that remove friction from everyday digital work, right inside the browser they already use.",
    features: [
      [
        "Browser extensions",
        "Lightweight extensions that add useful shortcuts to the pages you work in.",
      ],
      [
        "Web applications",
        "Focused web tools that open instantly, with nothing to install.",
      ],
      [
        "One job, done well",
        "Every tool is built around a single task, so it stays simple to use.",
      ],
      [
        "Fast & lightweight",
        "Designed to load quickly and keep your browser responsive.",
      ],
      [
        "Privacy-minded",
        "Tools are built to do their work without collecting more than they need.",
      ],
      [
        "A growing collection",
        "New tools are added as we find more everyday tasks worth simplifying.",
      ],
    ],
    capabilities: [
      "Simplify repetitive browser tasks",
      "Quick-access utilities in one click",
      "Works across everyday websites",
      "No-install web tools",
      "Clean, distraction-free interfaces",
    ],
    useCases: [
      ["Professionals", "Cut down repetitive steps in daily browser work."],
      ["Students", "Keep research, notes and online tasks moving quickly."],
      ["Creators & marketers", "Handle routine content and web tasks faster."],
    ],
    faqs: [
      [
        "What is Kuracode?",
        "Kuracode is a collection of productivity-focused browser extensions and web applications built by WEFIK to simplify everyday digital workflows.",
      ],
      [
        "Do I need to install anything?",
        "The web apps run in your browser with nothing to install. Browser extensions are added to your browser in a click.",
      ],
      [
        "Who builds Kuracode?",
        "Kuracode is designed, built and maintained by WEFIK, a digital agency and product company in Kolkata, India.",
      ],
    ],
  },
  {
    slug: "weclip",
    name: "WeClip",
    icon: "clapperboard",
    logo: "/products/weclip/logo.png",
    // The WeClip app icon is already a full square tile.
    logoFit: "full",
    screenshots: [
      {
        src: "/products/weclip/screenshot-1.webp",
        width: 1200,
        height: 630,
        alt: "WeClip video editor: preview, layout panel and timeline",
      },
    ],
    color: ["#e11d48", "#fb7185"],
    category: "AI Video Editing",
    schemaCategory: "MultimediaApplication",
    platforms: ["Web app"],
    tagline: "AI-powered automatic video editing and clipping.",
    headline: "Turn long videos into engaging clips, automatically",
    metaTitle: "WeClip — AI Video Clipping & Automatic Video Editing",
    metaDescription:
      "WeClip by WEFIK is an AI-powered video editing and clipping platform that helps creators turn long videos into engaging short clips, faster.",
    keywords: [
      "WeClip",
      "AI video clipping",
      "automatic video editor",
      "AI clip maker",
      "short video creator",
    ],
    cta: { label: "Launch WeClip", url: "https://weclip.wefik.in/" },
    story: [
      "Creators spend hours scrubbing through long recordings to find the moments worth sharing. WeClip was built to take that work off their plate.",
      "Using AI, WeClip finds the engaging parts of a video and turns them into ready-to-share clips, so creators can spend their time creating instead of editing.",
    ],
    purpose:
      "To make professional-looking short-form video fast and accessible for every creator, brand and business.",
    features: [
      [
        "AI clip detection",
        "Automatically finds the most engaging moments in long videos.",
      ],
      [
        "Automatic editing",
        "Turns raw footage into clean, ready-to-post clips.",
      ],
      [
        "Short-form ready",
        "Clips formatted for reels, shorts and social feeds.",
      ],
      [
        "Fast turnaround",
        "Go from upload to shareable clips in far less time.",
      ],
      [
        "Simple workflow",
        "Upload, review and export without a steep learning curve.",
      ],
      [
        "Built for creators",
        "Designed around how creators and social teams actually work.",
      ],
    ],
    capabilities: [
      "Long-to-short video repurposing",
      "AI-assisted highlight selection",
      "Social-ready clip formats",
      "Streamlined review and export",
      "Browser-based, no heavy software",
    ],
    useCases: [
      [
        "Content creators",
        "Repurpose streams, podcasts and vlogs into daily clips.",
      ],
      [
        "Brands & agencies",
        "Produce more social video without growing the edit team.",
      ],
      ["Educators & coaches", "Turn long sessions into bite-sized lessons."],
    ],
    faqs: [
      [
        "What does WeClip do?",
        "WeClip uses AI to find engaging moments in long videos and automatically turns them into short, shareable clips.",
      ],
      [
        "Do I need video editing experience?",
        "No. WeClip is designed to be simple: upload your video, review the suggested clips and export.",
      ],
      [
        "Where can I use WeClip?",
        "WeClip runs in your browser at weclip.wefik.in.",
      ],
    ],
  },
  {
    slug: "tillivo",
    name: "Tillivo",
    icon: "receipt",
    logo: "/products/tillivo/logo.svg",
    screenshots: [
      {
        src: "/products/tillivo/screenshot-1.webp",
        width: 1360,
        height: 853,
        alt: "Tillivo welcome screen: billing in seconds, bills on WhatsApp, works without internet and loyalty coins, with Create my shop",
      },
    ],
    color: ["#0891b2", "#22d3ee"],
    category: "Inventory & Billing",
    schemaCategory: "BusinessApplication",
    platforms: ["Web app"],
    tagline: "Easy inventory and billing software for retail.",
    headline: "Billing and inventory, finally simple",
    metaTitle: "Tillivo — Inventory & Billing Software for Retail Shops",
    metaDescription:
      "Tillivo by WEFIK is easy-to-use inventory and billing management software that simplifies retail operations, sales and stock management.",
    keywords: [
      "Tillivo",
      "inventory and billing software",
      "retail billing software",
      "POS billing software India",
      "stock management software",
    ],
    cta: {
      label: "Get Started with Tillivo",
      url: "https://tillivo.pages.dev/",
    },
    story: [
      "Many retail businesses still juggle paper bills, spreadsheets and guesswork about what's in stock. Tillivo brings it all into one simple system.",
      "We designed Tillivo so that anyone at the counter can create a bill in seconds, while owners get a clear view of sales and stock.",
    ],
    purpose:
      "To give retailers billing and inventory software that is quick to learn, fast at the counter and clear about the numbers that matter.",
    features: [
      ["Fast billing", "Create clean, accurate bills in a few taps."],
      ["Inventory management", "Track stock levels and know what to reorder."],
      ["Sales tracking", "See what's selling and how the business is doing."],
      ["Product catalogue", "Keep products, prices and details organised."],
      ["Simple to learn", "A clean interface staff can pick up quickly."],
      ["Web-based", "Runs in the browser, with nothing complex to install."],
    ],
    capabilities: [
      "Counter billing and invoices",
      "Stock in / stock out tracking",
      "Sales summaries and reports",
      "Product and price management",
      "Retail-friendly workflows",
    ],
    useCases: [
      ["Retail shops", "Bill customers quickly and keep stock accurate."],
      [
        "Small businesses",
        "Replace paper bills and spreadsheets with one tool.",
      ],
      ["Growing stores", "Get clear sales and inventory insight as you scale."],
    ],
    faqs: [
      [
        "What is Tillivo?",
        "Tillivo is inventory and billing management software from WEFIK that simplifies retail operations, sales and stock management.",
      ],
      [
        "Is Tillivo hard to learn?",
        "No. Tillivo is designed to be easy to use, so staff can start billing quickly.",
      ],
      [
        "How do I start using Tillivo?",
        "Visit tillivo.pages.dev to get started.",
      ],
    ],
  },
  {
    slug: "wefik-hrms",
    name: "WEFIK HRMS",
    icon: "users",
    logo: "/products/wefik-hrms/logo.svg",
    screenshots: [
      {
        src: "/products/wefik-hrms/screenshot-1.webp",
        width: 1440,
        height: 900,
        alt: "WEFIK HRMS sign-in page: attendance, payroll, leave and learning in one people platform",
      },
    ],
    logoFit: "full",
    color: ["#4d7c0f", "#a3e635"],
    category: "HR Management",
    schemaCategory: "BusinessApplication",
    platforms: ["Web app", "Employee portal"],
    tagline: "End-to-end HR management and employee portal.",
    headline: "Every HR operation, one connected system",
    metaTitle: "WEFIK HRMS — HR Management System & Employee Portal",
    metaDescription:
      "WEFIK HRMS is a complete end-to-end human resource management system and employee portal for managing your organisation's HR operations.",
    keywords: [
      "WEFIK HRMS",
      "HR management system",
      "HRMS software India",
      "employee portal",
      "human resource management software",
    ],
    cta: { label: "Launch WEFIK HRMS", url: "https://hr.wefik.in" },
    story: [
      "HR teams often manage people across scattered spreadsheets, emails and forms. WEFIK HRMS brings employee information and HR operations together in one place.",
      "With a dedicated employee portal, staff can help themselves, and HR spends less time on admin and more time on people.",
    ],
    purpose:
      "To give organisations one complete system for HR operations, and give every employee a simple portal of their own.",
    features: [
      [
        "Employee records",
        "Keep employee profiles and documents organised in one place.",
      ],
      [
        "Employee portal",
        "A self-service portal where staff can access their own information.",
      ],
      [
        "Attendance & leave",
        "Manage attendance and leave requests in one workflow.",
      ],
      [
        "HR operations",
        "Handle day-to-day HR processes from a single dashboard.",
      ],
      [
        "Role-based access",
        "The right information for HR, managers and employees.",
      ],
      ["Web-based", "Access from anywhere, with nothing to install."],
    ],
    capabilities: [
      "Centralised employee database",
      "Self-service employee portal",
      "Leave and attendance workflows",
      "HR dashboards",
      "Access control by role",
    ],
    useCases: [
      ["Growing companies", "Move HR off spreadsheets as the team grows."],
      ["HR teams", "Cut admin work with one connected system."],
      ["Employees", "Find what they need without emailing HR."],
    ],
    faqs: [
      [
        "What is WEFIK HRMS?",
        "WEFIK HRMS is an end-to-end human resource management system with an employee portal for managing an organisation's HR operations.",
      ],
      [
        "Does it include an employee portal?",
        "Yes. Employees get their own portal to access their information and HR services.",
      ],
      ["Where can I access it?", "WEFIK HRMS is available at hr.wefik.in."],
    ],
  },
  {
    slug: "site-checkup",
    name: "Site Checkup",
    icon: "shield",
    logo: "/products/site-checkup/logo.svg",
    screenshots: [
      {
        src: "/products/site-checkup/screenshot-1.webp",
        width: 1440,
        height: 900,
        alt: "Site Checkup in the WordPress dashboard: security checklist coverage, web server, backup and checklist sections",
      },
    ],
    color: ["#15803d", "#4ade80"],
    category: "WordPress Security Plugin",
    schemaCategory: "SecurityApplication",
    platforms: ["WordPress plugin"],
    tagline: "A WordPress security plugin that protects your site.",
    headline: "Stronger security for every WordPress site",
    metaTitle: "Site Checkup — WordPress Security Plugin",
    metaDescription:
      "Site Checkup is a WordPress security plugin by WEFIK that helps strengthen, protect and enhance the security of WordPress websites.",
    keywords: [
      "Site Checkup",
      "WordPress security plugin",
      "WordPress security",
      "secure WordPress site",
      "WordPress hardening plugin",
    ],
    cta: {
      label: "Download Plugin",
      url: "https://www.genioussonu.me/plugin/genioussonu-site-checkup",
      download: true,
    },
    story: [
      "WordPress powers a huge share of the web, which also makes it a frequent target. Many site owners don't know where their security gaps are until something goes wrong.",
      "Site Checkup was built from our experience maintaining WordPress sites: a plugin that helps you find weak spots and strengthen your site's protection.",
    ],
    purpose:
      "To make strong WordPress security accessible to every site owner, not only those with a security team.",
    features: [
      ["Security checks", "Review your site for common security weaknesses."],
      [
        "Hardening",
        "Apply settings that strengthen your WordPress installation.",
      ],
      ["Protection", "Help defend your site against common threats."],
      ["Clear guidance", "Understand what needs attention and why."],
      ["Lightweight", "Built to protect your site without slowing it down."],
      ["Made for WordPress", "Installs and runs like any WordPress plugin."],
    ],
    capabilities: [
      "Site security review",
      "WordPress hardening options",
      "Protection against common attacks",
      "Easy dashboard inside WordPress",
      "Simple install and setup",
    ],
    useCases: [
      [
        "Site owners",
        "Check and strengthen site security without hiring an expert.",
      ],
      ["Agencies", "Add a security layer to every client site you manage."],
      ["Developers", "Harden new WordPress builds before launch."],
    ],
    faqs: [
      [
        "What is Site Checkup?",
        "Site Checkup is a WordPress security plugin from WEFIK that helps strengthen, protect and enhance WordPress website security.",
      ],
      [
        "How do I install it?",
        "Download the plugin from its official page, then upload and activate it from your WordPress dashboard under Plugins.",
      ],
      [
        "Will it slow down my site?",
        "Site Checkup is designed to be lightweight so it protects your site without weighing it down.",
      ],
    ],
  },
  {
    slug: "mimic-manager",
    name: "Mimic Manager",
    icon: "folder",
    logo: "/products/mimic-manager/logo.svg",
    // Free to use, per the product itself (its plugin readme: "100% free software under the GPL-2.0-or-later license").
    free: true,
    color: ["#2563eb", "#60a5fa"],
    category: "AI WordPress Plugin",
    schemaCategory: "UtilitiesApplication",
    platforms: ["WordPress plugin"],
    tagline: "AI-powered file management for WordPress.",
    headline: "Smarter file management inside WordPress",
    metaTitle: "Mimic Manager — AI File Manager Plugin for WordPress",
    metaDescription:
      "Mimic Manager by WEFIK is an AI-powered file management plugin for WordPress that makes managing your website's files smarter and more efficient.",
    keywords: [
      "Mimic Manager",
      "WordPress file manager plugin",
      "AI file manager",
      "WordPress media management",
      "AI WordPress plugin",
    ],
    cta: {
      label: "Download Plugin",
      url: "https://mimic-manager.vercel.app",
      download: true,
    },
    story: [
      "Managing files on a WordPress site often means FTP clients, cluttered media libraries and guesswork. Mimic Manager brings smart file management straight into the WordPress dashboard.",
      "With AI assistance, finding, organising and managing your site's files becomes faster and far less tedious.",
    ],
    purpose:
      "To make WordPress file management intelligent, organised and efficient, without leaving the dashboard.",
    features: [
      ["AI assistance", "Use AI to make finding and organising files faster."],
      [
        "File management",
        "Browse and manage your site's files from the dashboard.",
      ],
      ["Organisation", "Keep files and media tidy and easy to find."],
      ["Efficient workflows", "Fewer steps for everyday file tasks."],
      ["Inside WordPress", "No separate FTP tool needed for common tasks."],
      ["Easy setup", "Install and activate like any WordPress plugin."],
    ],
    capabilities: [
      "AI-assisted file organisation",
      "Dashboard file browsing",
      "Faster file search",
      "Cleaner media management",
      "Simple plugin install",
    ],
    useCases: [
      ["Site owners", "Manage files without learning FTP."],
      ["Content teams", "Keep media libraries organised as they grow."],
      [
        "Developers & agencies",
        "Speed up routine file work across client sites.",
      ],
    ],
    faqs: [
      [
        "What is Mimic Manager?",
        "Mimic Manager is an AI-powered file management plugin for WordPress, built by WEFIK to make website file management smarter and more efficient.",
      ],
      [
        "How do I get it?",
        "Download Mimic Manager from its official page, then upload and activate it in your WordPress dashboard.",
      ],
      [
        "Do I need FTP?",
        "For everyday file tasks, no. Mimic Manager lets you manage files from inside WordPress.",
      ],
    ],
  },
  {
    slug: "zueat",
    name: "ZuEat",
    icon: "utensils",
    logo: "/products/zueat/logo.svg",
    logoFit: "full",
    color: ["#ea580c", "#fb923c"],
    category: "Restaurant Management",
    schemaCategory: "BusinessApplication",
    platforms: ["Web app"],
    tagline: "Restaurant billing, reservations and office food ordering.",
    headline: "Run your restaurant from one simple system",
    metaTitle: "ZuEat — Restaurant Management, Billing & Table Booking",
    metaDescription:
      "ZuEat by WEFIK is a restaurant management and billing solution with billing, table reservations and office food ordering in one system.",
    keywords: [
      "ZuEat",
      "restaurant management software",
      "restaurant billing software",
      "table reservation system",
      "office food ordering",
    ],
    cta: {
      label: "Ask about ZuEat",
      url: "https://www.wefik.in/contact#contact-form",
    },
    story: [
      "Restaurants run on speed: fast billing, smooth reservations and orders that don't get lost. ZuEat brings these into one easy system.",
      "Beyond the restaurant floor, ZuEat also supports office food ordering, helping restaurants serve workplaces with less back-and-forth.",
    ],
    purpose:
      "To help restaurants bill faster, manage tables better and reach new customers through office food ordering.",
    features: [
      [
        "Restaurant billing",
        "Quick, accurate billing for dine-in and takeaway.",
      ],
      ["Table reservations", "Manage bookings and table availability."],
      ["Office food ordering", "Take and manage food orders from offices."],
      [
        "Order management",
        "Keep every order organised from kitchen to counter.",
      ],
      ["Easy to use", "A clean interface staff can learn fast."],
      ["Web-based", "Runs in the browser on the devices you already have."],
    ],
    capabilities: [
      "Billing and invoices",
      "Reservation management",
      "Corporate and office ordering",
      "Order tracking",
      "Restaurant-friendly workflows",
    ],
    useCases: [
      ["Restaurants & cafés", "Speed up billing and manage tables smoothly."],
      ["Cloud kitchens", "Handle office and bulk orders in one place."],
      ["Offices", "Order food for teams with less hassle."],
    ],
    faqs: [
      [
        "What is ZuEat?",
        "ZuEat is a restaurant management and billing solution from WEFIK with billing, table reservations and office food ordering.",
      ],
      [
        "Does ZuEat support table bookings?",
        "Yes. ZuEat includes table reservation management.",
      ],
      [
        "Where can I learn more?",
        "Send us a message and we will show you ZuEat.",
      ],
    ],
  },
  {
    slug: "wefu",
    name: "WeFu",
    icon: "bot",
    // Drawn from the WeFu chat launcher's mascot (src/components/chatbot/MascotIcon.jsx).
    logo: "/products/wefu/logo.svg",
    logoFit: "full",
    color: ["#0f766e", "#2dd4bf"],
    category: "AI Chatbot & Support",
    schemaCategory: "BusinessApplication",
    platforms: ["Web widget", "API & integrations"],
    tagline: "AI chatbot and complete customer support system.",
    headline: "AI customer support that fits any stack",
    metaTitle: "WeFu — AI Chatbot & Customer Support System",
    metaDescription:
      "WeFu by WEFIK is an AI-powered chatbot and complete customer support system that integrates with virtually any website or technology stack.",
    keywords: [
      "WeFu",
      "AI chatbot",
      "customer support chatbot",
      "AI customer support software",
      "website chatbot integration",
    ],
    cta: {
      label: "Get Started with WeFu",
      url: "https://www.wefik.in/contact#contact-form",
    },
    story: [
      "Customers expect instant answers, at any hour. Most businesses can't staff support around the clock, and generic chatbots often frustrate more than they help.",
      "WeFu combines an AI chatbot with a complete support system, and is built to plug into virtually any technology stack, so businesses can answer customers instantly wherever they are.",
    ],
    purpose:
      "To give every business fast, helpful, always-on customer support that works with the tools they already use.",
    features: [
      ["AI chatbot", "Answer customer questions instantly, any time of day."],
      [
        "Complete support system",
        "Manage conversations and support in one place.",
      ],
      [
        "Integrates anywhere",
        "Connect with virtually any website or technology stack.",
      ],
      [
        "Human handoff",
        "Bring your team in when a conversation needs a person.",
      ],
      [
        "Trained on your content",
        "Answers grounded in your business information.",
      ],
      ["Easy embed", "Add WeFu to your site with a simple integration."],
    ],
    capabilities: [
      "24/7 automated answers",
      "Support conversation management",
      "Website and app integration",
      "Team handoff",
      "Works across tech stacks",
    ],
    useCases: [
      ["E-commerce", "Answer order and product questions instantly."],
      ["Service businesses", "Capture and qualify enquiries around the clock."],
      ["SaaS & apps", "Reduce support tickets with instant, in-app help."],
    ],
    faqs: [
      [
        "What is WeFu?",
        "WeFu is an AI-powered chatbot and complete customer support system from WEFIK that can be integrated with virtually any technology stack.",
      ],
      [
        "Can WeFu work with my website?",
        "Yes. WeFu is designed to integrate with virtually any website or tech stack.",
      ],
      [
        "Can my team take over conversations?",
        "Yes. WeFu supports handing conversations to your team when a person is needed.",
      ],
    ],
  },
];

export const getProduct = (slug) => PRODUCTS.find((p) => p.slug === slug);

// Host name shown next to external links, e.g. "weclip.wefik.in".
export const productHost = (p) => new URL(p.cta.url).host.replace(/^www\./, "");
