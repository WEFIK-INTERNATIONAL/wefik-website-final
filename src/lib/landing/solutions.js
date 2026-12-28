// Solution pages (/solutions/[slug]): software for one business problem.
// Each is backed by a WEFIK product or delivered work. Same fields as
// industries, plus industries (the /industries slugs it serves).

export const SOLUTIONS = [
  {
    slug: "b2b-ordering-and-catalogues",
    name: "B2B Ordering & Product Catalogues",
    metaTitle: "B2B Ordering Portal & Online Product Catalogue Development",
    metaDescription:
      "Online product catalogues, dealer logins with trade prices, bulk ordering and request-a-quote for wholesalers, distributors and manufacturers. Built by WEFIK.",
    h1: "B2B ordering portals and online product catalogues",
    intro: [
      "Trade buyers don't shop like consumers. They know what they want, they buy in quantity, and the price depends on who they are. A B2B portal gives them a catalogue they can trust, their own prices and a fast way to order or ask for a quote.",
      "WEFIK builds B2B catalogues and ordering on WooCommerce, Shopify or a custom Next.js app, depending on your catalogue size, pricing rules and the systems it must connect to.",
    ],
    challenges: [
      [
        "Customer-specific prices",
        "Different buyers get different prices, discounts and credit terms.",
      ],
      [
        "Large, technical catalogues",
        "Thousands of products with variants and specifications.",
      ],
      [
        "Orders by phone and chat",
        "Orders arrive everywhere and are retyped into the system.",
      ],
      [
        "Reorders are slow",
        "Regular buyers order the same things again and again by hand.",
      ],
    ],
    builds: [
      [
        "Searchable catalogue",
        "Categories, filters, specifications and downloadable data sheets.",
      ],
      [
        "Buyer accounts",
        "Approved buyers see trade prices, minimum quantities and order history.",
      ],
      [
        "Bulk & quick ordering",
        "Order by SKU, mixed variants in one grid, and one-click reorder.",
      ],
      [
        "Request-a-quote",
        "A quote list for large or custom orders instead of a cart.",
      ],
      ["Approvals", "New buyers are approved before they see prices."],
      [
        "Integrations",
        "Stock and orders synced with inventory, billing or ERP software.",
      ],
    ],
    works: ["loop-stock-wear", "trentfash", "market-dojo"],
    products: ["tillivo"],
    services: [
      "custom-software",
      "shopify-development",
      "wordpress-development",
    ],
    seo: ["ecommerce-seo", "woocommerce-seo"],
    industries: [
      "wholesale-and-distribution",
      "fashion-and-clothing",
      "industrial-and-safety-equipment",
    ],
    audience: [
      "Wholesalers and distributors",
      "Manufacturers selling to dealers",
      "Brands with retail partners",
      "Suppliers with large catalogues",
    ],
    faqs: [
      [
        "Is B2B different from a normal online store?",
        "Yes: buyer-specific prices, minimum quantities, bulk ordering and quotations, and usually approval before anyone sees prices.",
      ],
      [
        "Can it work without online payment?",
        "Yes. Many B2B portals take orders or quote requests and invoice later on agreed credit terms.",
      ],
      [
        "Which platform do you use?",
        "WooCommerce or Shopify for many catalogues, and a custom Next.js app when pricing rules or integrations are complex.",
      ],
    ],
  },
  {
    slug: "inventory-and-billing",
    name: "Inventory & Billing Software",
    metaTitle: "Inventory & Billing Software for Shops and Small Businesses",
    metaDescription:
      "Fast billing, stock management and sales tracking with Tillivo, WEFIK's own inventory and billing software, or a custom system built for your business.",
    h1: "Inventory and billing software that anyone at the counter can use",
    intro: [
      "Billing and stock are the heartbeat of a shop or trading business. When they live on paper and in spreadsheets, owners lose track of what sells and what is running out. WEFIK builds Tillivo, our own web-based billing and inventory software, for exactly this.",
      "Where a business needs more than Tillivo offers, we build a custom system around its products, branches and accounting.",
    ],
    challenges: [
      [
        "Slow billing",
        "Queues at the counter and mistakes on handwritten bills.",
      ],
      [
        "Unknown stock",
        "Nobody is sure what is in stock until someone checks.",
      ],
      [
        "No sales picture",
        "Owners can't see which products and days earn the most.",
      ],
      [
        "Several places to update",
        "The counter, the website and the books all hold different numbers.",
      ],
    ],
    builds: [
      ["Fast billing", "Bills in seconds, with quick product search."],
      ["Stock management", "Stock that updates with every sale and purchase."],
      [
        "Sales tracking",
        "Reports by product, day and period that owners can read on a phone.",
      ],
      [
        "Product catalogue",
        "One product list for the counter and the website.",
      ],
      ["Web-based", "Works in a browser, so there is nothing to install."],
      [
        "Custom versions",
        "Branches, warehouses or special workflows when you need them.",
      ],
    ],
    works: [],
    products: ["tillivo"],
    services: ["custom-software", "web-app-development"],
    seo: [],
    industries: [
      "retail-shops",
      "wholesale-and-distribution",
      "fashion-and-clothing",
    ],
    audience: [
      "Retail shops",
      "Small businesses",
      "Growing stores",
      "Traders and wholesalers",
    ],
    faqs: [
      [
        "What is Tillivo?",
        "Tillivo is WEFIK's inventory and billing software for retail: fast billing, inventory, sales tracking and a product catalogue, in a web app.",
      ],
      [
        "Do I need to install anything?",
        "No. Tillivo is web-based and runs in a browser.",
      ],
      [
        "Can you build a custom version?",
        "Yes, when you need branches, warehouses or workflows Tillivo doesn't cover.",
      ],
    ],
  },
  {
    slug: "quotation-and-invoicing",
    name: "Quotation & Invoicing Systems",
    metaTitle: "Quotation & Invoice Management Software Development",
    metaDescription:
      "Quotation systems with GST, product price lists, PDF quotes and one-step conversion to invoices. WEFIK builds and runs its own quotation system and builds yours.",
    h1: "Quotation and invoicing systems that turn quotes into orders faster",
    intro: [
      "In B2B, whoever sends a clear quotation first often wins the order. Yet many businesses still build quotes by copying an old one in a spreadsheet. WEFIK builds quotation systems that produce correct, branded quotations in minutes.",
      "We built and use our own quotation and invoicing system at WEFIK every day, so we design these tools from real use: price lists, taxes, terms, versions and the step from quote to invoice.",
    ],
    challenges: [
      [
        "Quotes copied from old quotes",
        "Wrong prices and old terms slip through.",
      ],
      ["Slow replies lose orders", "Building a quote by hand takes hours."],
      [
        "Versions get confused",
        "Nobody is sure which revision the customer accepted.",
      ],
      [
        "Retyping into invoices",
        "Accepted quotes are typed again as invoices.",
      ],
    ],
    builds: [
      [
        "Price lists",
        "Products and services with current prices in one place.",
      ],
      [
        "Branded PDF quotations",
        "Your logo, terms and bank details on every quote.",
      ],
      [
        "Taxes and discounts",
        "GST per line, HSN codes and discounts calculated for you.",
      ],
      [
        "Versions and status",
        "Draft, sent, revised, accepted and lost, with history.",
      ],
      ["Quote to invoice", "Accepted quotes become invoices in one step."],
      ["Team access", "Roles for sales, accounts and management."],
    ],
    works: [],
    products: [],
    // proof: the system WEFIK built and uses for its own client work
    ownTool: "WEFIK's own quotation and invoicing system",
    services: ["custom-software", "crm-solutions", "web-app-development"],
    seo: [],
    industries: [
      "wholesale-and-distribution",
      "industrial-and-safety-equipment",
      "fashion-and-clothing",
    ],
    audience: [
      "Suppliers and distributors",
      "Agencies and service firms",
      "Manufacturers and contractors",
      "Any team sending many quotes",
    ],
    faqs: [
      [
        "Do you use this kind of system yourselves?",
        "Yes. WEFIK built and runs its own quotation and invoicing system for its client work.",
      ],
      [
        "Can it handle GST?",
        "Yes: GST per line, HSN or SAC codes, and the totals your accountant expects.",
      ],
      [
        "Can it connect to our CRM or accounting?",
        "Usually, through an integration or exports. We confirm what is possible at the start.",
      ],
    ],
  },
  {
    slug: "hr-and-employee-portals",
    name: "HR & Employee Portals",
    metaTitle: "HRMS & Employee Portal Software for Growing Companies",
    metaDescription:
      "Employee records, attendance, leave and a self-service employee portal with WEFIK HRMS, WEFIK's own HR management software, or a custom HR system.",
    h1: "HR software and employee portals for growing companies",
    intro: [
      "As a company grows, HR moves from a spreadsheet to a full-time headache: records, attendance, leave and endless requests. WEFIK HRMS, our own HR management software, brings them into one system with a portal where employees help themselves.",
      "For companies with their own rules and approval chains, we build custom HR tools around them.",
    ],
    challenges: [
      [
        "Records everywhere",
        "Employee details spread across files, email and forms.",
      ],
      [
        "Leave by email",
        "Requests and approvals get lost, and balances are guessed.",
      ],
      ["Attendance disputes", "No single record that everyone trusts."],
      [
        "HR does admin, not people work",
        "Routine requests take most of the day.",
      ],
    ],
    builds: [
      [
        "Employee records",
        "One place for every employee's details and documents.",
      ],
      ["Attendance & leave", "Requests, approvals and balances, all recorded."],
      [
        "Employee portal",
        "Self-service for staff to see and request what they need.",
      ],
      [
        "Role-based access",
        "Employees, managers and HR each see the right things.",
      ],
      ["Web-based", "Works in a browser on desktop and phone."],
      ["Custom rules", "Approval chains and policies built for your company."],
    ],
    works: [],
    products: ["wefik-hrms"],
    services: ["custom-software", "web-app-development"],
    seo: [],
    industries: ["saas-and-technology", "education"],
    audience: [
      "Growing companies",
      "HR teams",
      "Multi-branch businesses",
      "Startups formalising HR",
    ],
    faqs: [
      [
        "What is WEFIK HRMS?",
        "WEFIK's HR management software: employee records, attendance and leave, HR operations, and a self-service employee portal with role-based access.",
      ],
      [
        "Can employees use it on their phones?",
        "Yes, it is web-based and works in a phone browser.",
      ],
      [
        "Can it follow our approval process?",
        "We can configure or build approval chains that match your policies.",
      ],
    ],
  },
  {
    slug: "restaurant-ordering-and-reservations",
    name: "Restaurant Ordering & Reservations",
    metaTitle: "Restaurant Billing, Reservation & Online Ordering Software",
    metaDescription:
      "Restaurant billing, table reservations, online ordering and office food ordering with ZuEat, WEFIK's restaurant system, plus restaurant websites that bring bookings.",
    h1: "Restaurant billing, reservations and online ordering",
    intro: [
      "Restaurants run on speed: fast bills, smooth reservations and orders that never get lost. ZuEat, WEFIK's restaurant management system, puts billing, reservations and office food ordering into one place.",
      "Pair it with a restaurant website, like the one we built for Bollywood Bites in Los Angeles, and guests can find the menu, book a table and order directly.",
    ],
    challenges: [
      ["Missed reservations", "Phone bookings get lost at the busiest hour."],
      ["Slow billing", "Busy nights mean queues and mistakes at the counter."],
      [
        "App commissions",
        "Delivery platforms take a large cut of every order.",
      ],
      [
        "Office orders by phone",
        "Workplace lunch orders arrive in messy calls and messages.",
      ],
    ],
    builds: [
      ["Restaurant billing", "Fast, accurate bills during service."],
      ["Table reservations", "Reservations recorded in one place."],
      ["Office food ordering", "A simple way for offices to order meals."],
      ["Order management", "Every order tracked from order to delivery."],
      ["Direct online ordering", "Ordering from your own website."],
      ["Restaurant website", "Menus, catering and booking pages that rank."],
    ],
    works: ["bollywood-bites"],
    products: ["zueat"],
    services: ["web-design", "custom-software"],
    seo: ["local-seo"],
    industries: ["restaurants-and-food"],
    audience: [
      "Restaurants and cafés",
      "Cloud kitchens",
      "Caterers",
      "Restaurants serving offices",
    ],
    faqs: [
      [
        "What does ZuEat do?",
        "ZuEat is WEFIK's restaurant management system for billing, table reservations, office food ordering and order management.",
      ],
      [
        "Is ZuEat available now?",
        "Contact us for a demo and to talk about your restaurant's needs.",
      ],
      [
        "Can you also build our website?",
        "Yes. See the Bollywood Bites case study for a full restaurant website we designed and built.",
      ],
    ],
  },
  {
    slug: "ai-customer-support",
    name: "AI Customer Support & Chatbots",
    metaTitle: "AI Chatbot & Customer Support System Development",
    metaDescription:
      "AI chatbots trained on your own content, with human handoff, that plug into any website or stack. WeFu, WEFIK's AI support system, answers customers around the clock.",
    h1: "AI chatbots and customer support that answer at any hour",
    intro: [
      "Customers expect instant answers, and most businesses can't staff support around the clock. WeFu, WEFIK's AI customer support system, answers from your own content and hands over to a person when it should.",
      "WeFu runs on wefik.in itself, so you can try it here: it answers questions about WEFIK's services and products, and passes leads to our team.",
    ],
    challenges: [
      [
        "The same questions all day",
        "Staff answer prices, timings and policies again and again.",
      ],
      [
        "Nobody answers at night",
        "Enquiries after hours wait until morning, or go elsewhere.",
      ],
      [
        "Generic bots frustrate",
        "Bots that don't know your business annoy customers.",
      ],
      [
        "Leads slip away",
        "Visitors leave without their details ever being taken.",
      ],
    ],
    builds: [
      [
        "Trained on your content",
        "Answers come from your website, documents and FAQs.",
      ],
      ["Human handoff", "Conversations pass to a person when needed."],
      [
        "Lead capture",
        "Interested visitors leave their details for your team.",
      ],
      [
        "Works with any stack",
        "Embed on any website, or connect through the API.",
      ],
      ["Alerts", "New leads and handoffs reach your team instantly."],
      ["Ongoing tuning", "Answers improve from real conversations."],
    ],
    works: [],
    products: ["wefu"],
    services: ["custom-software", "web-development"],
    seo: ["ai-rankings"],
    industries: [
      "healthcare-and-wellness",
      "home-and-local-services",
      "legal-and-professional-services",
      "saas-and-technology",
    ],
    audience: [
      "E-commerce stores",
      "Service businesses",
      "SaaS and apps",
      "Clinics and education",
    ],
    faqs: [
      [
        "Can I try WeFu?",
        "Yes: it is the assistant on wefik.in. Ask it about WEFIK's services.",
      ],
      [
        "Will it make things up?",
        "WeFu answers from your own content and hands over to a person when it isn't sure, rather than guessing.",
      ],
      [
        "Does it work with our website platform?",
        "WeFu is built to embed on virtually any website or connect through an API.",
      ],
    ],
  },
  {
    slug: "online-booking-and-enquiries",
    name: "Online Booking & Enquiry Systems",
    metaTitle: "Online Booking, Appointment & Enquiry Form Systems",
    metaDescription:
      "Service requests, appointment booking, quote forms and lead tracking for service businesses, clinics and contractors, so no enquiry is missed. Built by WEFIK.",
    h1: "Online booking and enquiry systems so no customer is missed",
    intro: [
      "For a service business, every missed call is a missed job. An online booking or enquiry system captures the request with all the details, any time of day, and puts it in front of your team.",
      "We have built service request and partner forms for a home appliance repair business, quote and contact flows for a restoration contractor in Vienna, and the lead system that runs WEFIK's own website.",
    ],
    challenges: [
      [
        "Enquiries missing details",
        "Every job starts with a call back to ask the basics.",
      ],
      [
        "Requests in many inboxes",
        "Email, WhatsApp and calls, with no single list.",
      ],
      ["Slow follow-up", "The first business to reply usually wins the job."],
      [
        "No record of results",
        "Nobody knows which enquiries became customers.",
      ],
    ],
    builds: [
      [
        "Smart request forms",
        "Ask for exactly what you need to quote or book.",
      ],
      ["Appointment booking", "Slots, confirmations and reminders."],
      [
        "Instant alerts",
        "New requests sent to your team by email or messaging apps.",
      ],
      ["Lead tracking", "Every enquiry recorded with its status."],
      ["Spam protection", "Forms that stop bots without annoying people."],
      ["Reporting", "See which pages and channels bring enquiries."],
    ],
    works: ["appliance-repair-service-website", "retrosan"],
    products: ["wefu"],
    services: ["web-development", "crm-solutions", "wordpress-development"],
    seo: ["local-seo"],
    industries: [
      "home-and-local-services",
      "healthcare-and-wellness",
      "property-and-construction",
      "legal-and-professional-services",
      "education",
      "restaurants-and-food",
    ],
    audience: [
      "Repair and home services",
      "Clinics",
      "Contractors",
      "Consultants and firms",
    ],
    faqs: [
      [
        "Can enquiries reach us instantly?",
        "Yes, by email and messaging apps, so the team can reply while the customer is still deciding.",
      ],
      [
        "Can customers pick an appointment time?",
        "Yes, with booking slots, confirmations and reminders.",
      ],
      [
        "Can you connect it to our CRM?",
        "Yes, or we can set up a simple CRM if you don't have one.",
      ],
    ],
  },
];

export const getSolution = (slug) => SOLUTIONS.find((s) => s.slug === slug);
