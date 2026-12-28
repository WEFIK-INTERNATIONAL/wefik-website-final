// Industry pages (/industries/[slug]): websites and software for one kind of
// business. Every claim of experience must point at a real case study
// (works) or a WEFIK product (products). Pages without delivered work in
// that industry say what WEFIK would build, never that it has built it.
//
// Fields: challenges and builds are [title, text]; works are /works slugs;
// products are /products slugs; services are /expertise slugs; seo are
// /seo slugs; solutions are /solutions slugs.

export const INDUSTRY_GROUPS = [
  ["commerce", "Retail, wholesale & trade"],
  ["services", "Services & professions"],
  ["people", "Health, education & hospitality"],
  ["tech", "Technology & industry"],
];

export const INDUSTRIES = [
  {
    slug: "restaurants-and-food",
    group: "people",
    name: "Restaurants & Food",
    metaTitle: "Restaurant Website & Ordering System Development",
    metaDescription:
      "Restaurant websites, menus, reservations, catering and food-truck pages, plus billing and ordering software. WEFIK builds for restaurants, cafés and cloud kitchens.",
    h1: "Websites and ordering systems for restaurants and food businesses",
    intro: [
      "A restaurant's website has one job: turn a hungry visitor into a booked table or an order. WEFIK designs restaurant sites that put the menu, the booking button and the phone number one tap away, and builds the software behind the counter.",
      "Most restaurants are several businesses under one name: a dining room, takeaway, catering, events and sometimes food trucks. Each one is searched for separately, so each deserves its own page instead of a single PDF menu nobody can find on Google.",
    ],
    challenges: [
      [
        "Menus nobody can find",
        "A PDF or photo menu can't be read by search engines and is painful on a phone.",
      ],
      [
        "Bookings by phone only",
        "Calls get missed at the busiest hour, and every missed call is an empty table.",
      ],
      [
        "Catering and events hidden away",
        "High-value catering and party enquiries get buried under the dining menu.",
      ],
      [
        "Commission-heavy apps",
        "Delivery apps own the customer and take a large cut of every order.",
      ],
    ],
    builds: [
      [
        "Menu pages that rank",
        "Real HTML menus, one page per menu: lunch, dinner, buffet, drinks, catering and events.",
      ],
      [
        "Reservations",
        "A booking page or integration so guests can reserve without calling.",
      ],
      [
        "Catering & event enquiries",
        "Dedicated pages and forms for catering, weddings and private events.",
      ],
      [
        "Direct online ordering",
        "Order-online flows that keep the customer relationship with you.",
      ],
      [
        "Billing & table management",
        "ZuEat, WEFIK's restaurant system, for billing, reservations and office food ordering.",
      ],
      [
        "Local SEO",
        "Restaurant details marked up for Google, plus a Business Profile that matches the site.",
      ],
    ],
    works: ["bollywood-bites"],
    products: ["zueat"],
    services: ["web-design", "web-development", "digital-marketing"],
    seo: ["local-seo"],
    solutions: [
      "restaurant-ordering-and-reservations",
      "online-booking-and-enquiries",
    ],
    audience: [
      "Restaurants and cafés",
      "Cloud kitchens",
      "Caterers and event kitchens",
      "Food trucks",
      "Bakeries and sweet shops",
    ],
    faqs: [
      [
        "Can you redesign our existing restaurant website?",
        "Yes. For Bollywood Bites in Los Angeles we rebuilt the whole site: separate menu pages, catering, food trucks, reservations and a press section, in Next.js with smooth animation.",
      ],
      [
        "Can customers order directly from our website?",
        "Yes. We can add direct ordering so you are not dependent on delivery apps for every order, or link to the platforms you already use.",
      ],
      [
        "Do you have software for billing and reservations?",
        "WEFIK's own product ZuEat covers restaurant billing, table reservations and office food ordering. Contact us for a demo.",
      ],
      [
        "Will our menu show up on Google?",
        "Menus built as real web pages, with the restaurant's details marked up, can be read and indexed by search engines, unlike PDFs or photos.",
      ],
    ],
  },
  {
    slug: "fashion-and-clothing",
    group: "commerce",
    name: "Fashion & Clothing",
    metaTitle: "Website Development for Clothing Brands & Wholesalers",
    metaDescription:
      "Online stores for clothing brands and B2B websites for garment wholesalers: catalogues with sizes and colours, bulk ordering, retailer enquiries and stock. Built by WEFIK.",
    h1: "Online stores and B2B websites for clothing brands and wholesalers",
    intro: [
      "Clothing is sold two ways, and they need different websites. A fashion brand needs a store that makes people want the product. A garment wholesaler needs a catalogue retailers can browse, enquire from and order in bulk. WEFIK builds both.",
      "We have built WooCommerce fashion stores for brands in India and the UK. For wholesalers we add what retail stores don't have: retailer accounts, wholesale prices, minimum order quantities and quotation requests.",
    ],
    challenges: [
      [
        "Sizes and colours multiply products",
        "One design in six sizes and five colours is thirty variants to keep in stock and on the site.",
      ],
      [
        "Retailers want wholesale, not retail",
        "Trade buyers need their own prices, pack sizes and a way to order in bulk.",
      ],
      [
        "Orders arrive on WhatsApp",
        "Enquiries scattered across chats and calls are hard to track and easy to lose.",
      ],
      [
        "Stock on the site goes out of date",
        "Selling something you no longer have costs a customer.",
      ],
    ],
    builds: [
      [
        "Fashion e-commerce stores",
        "WooCommerce or Shopify stores with filtering by category, size and colour, built mobile-first.",
      ],
      [
        "Wholesale catalogues",
        "A B2B catalogue retailers can browse with images, fabric, sizes and pack quantities.",
      ],
      [
        "Retailer accounts & trade pricing",
        "Logins that show wholesale prices and minimum order quantities to approved buyers.",
      ],
      [
        "Bulk orders & quotations",
        "Order forms for mixed sizes and colours, or a request-a-quote flow for large orders.",
      ],
      [
        "Stock and billing",
        "Inventory and billing with Tillivo, or a connection to the system you already use.",
      ],
      [
        "SEO for collections",
        "Collection pages and product data that search engines and shoppers can understand.",
      ],
    ],
    works: ["loop-stock-wear", "trentfash"],
    products: ["tillivo"],
    services: [
      "shopify-development",
      "wordpress-development",
      "custom-software",
    ],
    seo: ["ecommerce-seo", "woocommerce-seo", "shopify-seo"],
    solutions: [
      "b2b-ordering-and-catalogues",
      "inventory-and-billing",
      "quotation-and-invoicing",
    ],
    audience: [
      "Fashion and apparel brands",
      "Clothing and garment wholesalers",
      "Saree and ethnic-wear sellers",
      "Boutiques moving online",
      "Garment manufacturers selling to retailers",
    ],
    faqs: [
      [
        "Have you built clothing stores before?",
        "Yes: Loop Stock Wear, an Indian apparel brand, and TrentFash, a UK Afrocentric clothing brand, both on WooCommerce. Both case studies are on our works page.",
      ],
      [
        "Can wholesale buyers see different prices from retail customers?",
        "Yes. Approved retailer accounts can see trade prices, pack sizes and minimum quantities, while the public sees retail prices or none at all.",
      ],
      [
        "Shopify or WooCommerce for a clothing business?",
        "Shopify is quicker to run with less upkeep; WooCommerce gives more control and no platform fee per sale. We recommend one after seeing your catalogue size and how you sell.",
      ],
      [
        "Can orders still come through WhatsApp?",
        "Yes. We can add WhatsApp enquiry buttons on products, while orders and quotations are recorded in one place so none get lost.",
      ],
    ],
  },
  {
    slug: "wholesale-and-distribution",
    group: "commerce",
    name: "Wholesale & Distribution",
    metaTitle: "B2B Website & Software for Wholesalers and Distributors",
    metaDescription:
      "B2B websites, online product catalogues, quotation systems and inventory software for wholesalers, distributors and traders in India. Designed and built by WEFIK.",
    h1: "B2B websites and software for wholesalers and distributors",
    intro: [
      "Wholesalers and distributors rarely need a shop window. They need a catalogue buyers can trust, a fast way to answer price requests, and stock figures they can rely on. That is the website and software WEFIK builds for trading businesses.",
      "We run our own quotation and invoicing system and build Tillivo, our inventory and billing software, so we know these workflows from the inside: price lists that change, GST on every line, and quotations that need to become invoices without retyping.",
    ],
    challenges: [
      [
        "Price lists in spreadsheets",
        "Prices change often, and the PDF sent last month is already wrong.",
      ],
      [
        "Quotations take hours",
        "Every enquiry means building a quote by hand, so slow replies lose orders.",
      ],
      [
        "Buyers can't see the range",
        "Without an online catalogue, buyers only know what the sales rep remembers to mention.",
      ],
      [
        "Stock lives in one person's head",
        "Without a system, nobody knows what is available until someone checks the godown.",
      ],
    ],
    builds: [
      [
        "Online product catalogues",
        "Searchable catalogues with categories, specifications, brands and downloadable data sheets.",
      ],
      [
        "Request-a-quote",
        "Buyers add products to a quote list and send one request instead of a dozen calls.",
      ],
      [
        "Quotation & invoicing",
        "Quotations with GST that turn into invoices in one step, built on the workflow we use ourselves.",
      ],
      [
        "Dealer & distributor logins",
        "Private pages with trade prices, order history and reorder for approved buyers.",
      ],
      [
        "Inventory & billing",
        "Tillivo for stock and billing, or integration with your accounting software.",
      ],
      [
        "B2B SEO",
        "Category and product pages that rank for what trade buyers search.",
      ],
    ],
    works: ["market-dojo"],
    products: ["tillivo"],
    services: ["custom-software", "web-development", "crm-solutions"],
    seo: ["seo-services", "technical-seo"],
    solutions: [
      "b2b-ordering-and-catalogues",
      "quotation-and-invoicing",
      "inventory-and-billing",
    ],
    audience: [
      "Wholesalers and traders",
      "Distributors and stockists",
      "FMCG and food distributors",
      "Electrical and hardware suppliers",
      "Packaging and paper suppliers",
    ],
    faqs: [
      [
        "Do we need e-commerce with online payment?",
        "Often not. Many B2B sellers do better with a catalogue and request-a-quote, because prices depend on quantity and customer. We add online payment only where it fits.",
      ],
      [
        "Can quotations include GST?",
        "Yes. Quotations and invoices can include GST per line, HSN codes and your terms, and a quotation can become an invoice without retyping.",
      ],
      [
        "Can it connect to Tally or our accounting software?",
        "Usually yes, through exports or an integration, depending on the software and version. We check this at the start of the project.",
      ],
      [
        "Have you worked with B2B companies?",
        "Yes, including the corporate website for Market Dojo, a UK procurement software company, and our own billing and quotation tools.",
      ],
    ],
  },
  {
    slug: "industrial-and-safety-equipment",
    group: "tech",
    name: "Industrial & Safety Equipment",
    metaTitle: "Website Development for Fire Safety & Industrial Suppliers",
    metaDescription:
      "Product catalogues with specifications, data sheets, quotation requests and service booking for fire safety, electrical and industrial equipment suppliers. By WEFIK.",
    h1: "Websites for fire safety, electrical and industrial equipment suppliers",
    intro: [
      "Equipment buyers judge a supplier by how clearly it shows specifications, certifications and availability. A fire extinguisher seller, a fire alarm installer and a machinery manufacturer each need a different site, but all of them need buyers to find the right product and ask for a price quickly.",
      "WEFIK builds catalogue-led websites for equipment businesses: structured specifications, data-sheet downloads, quotation requests for bulk and project orders, and booking for servicing and annual maintenance contracts.",
    ],
    challenges: [
      [
        "Specifications are hard to present",
        "Capacities, ratings, standards and models don't fit a normal shop layout.",
      ],
      [
        "Every order is a quotation",
        "Project and bulk buyers need prices for quantities, not a cart.",
      ],
      [
        "Service work is booked by phone",
        "Refilling, inspection and AMC visits are tracked in notebooks and missed.",
      ],
      [
        "Several kinds of buyer",
        "Facility managers, contractors and dealers all want different things from the same site.",
      ],
    ],
    builds: [
      [
        "Specification catalogues",
        "Products with comparable specs, standards, certifications and downloadable data sheets.",
      ],
      [
        "Quotation requests",
        "Multi-product quote requests with quantities and site details, sent straight to your sales team.",
      ],
      [
        "Service & AMC booking",
        "Booking and reminders for refilling, inspection and maintenance visits.",
      ],
      [
        "Dealer enquiries",
        "A separate route for dealers and distributors who want to stock your products.",
      ],
      [
        "Lead tracking",
        "Enquiries collected in a CRM so every quote is followed up.",
      ],
      [
        "Industrial SEO",
        "Product and category pages that answer what buyers actually search for.",
      ],
    ],
    works: ["retrosan", "nelson-park"],
    products: [],
    services: ["web-development", "custom-software", "crm-solutions"],
    seo: ["technical-seo", "seo-services"],
    solutions: [
      "b2b-ordering-and-catalogues",
      "quotation-and-invoicing",
      "online-booking-and-enquiries",
    ],
    audience: [
      "Fire extinguisher and fire safety equipment suppliers",
      "Fire alarm and protection installers",
      "Electrical equipment suppliers",
      "Industrial machinery and pump dealers",
      "CCTV and security equipment distributors",
    ],
    faqs: [
      [
        "Can each product show its technical specifications?",
        "Yes. Specifications are stored as structured fields, so products can be filtered and compared, and data sheets can be attached as downloads.",
      ],
      [
        "Can customers book servicing and refilling online?",
        "Yes. We can add booking for servicing, inspection and AMC visits, with reminders before the next one is due.",
      ],
      [
        "Have you built for this kind of business?",
        "We built the website for Retrosan, a Vienna water, fire and mould damage restoration company, and for Nelson Park, a UK industrial estate. For equipment suppliers we would start from your catalogue and sales process.",
      ],
      [
        "Do we need online payments?",
        "Usually not for project and bulk sales: a quotation flow suits them better. Small consumables can have a cart if you want one.",
      ],
    ],
  },
  {
    slug: "retail-shops",
    group: "commerce",
    name: "Retail Shops",
    metaTitle: "Billing Software & Online Stores for Retail Shops",
    metaDescription:
      "Billing and inventory software, online stores and local SEO for retail shops and small stores in India. Tillivo, WEFIK's retail billing software, plus custom builds.",
    h1: "Billing software and online stores for retail shops",
    intro: [
      "A retail shop needs two things from technology: a counter that bills in seconds, and a way for nearby customers to find it online. WEFIK builds both, starting with Tillivo, our own inventory and billing software for retail.",
      "Shops that want to sell online get a store connected to the same products and stock, so the website never sells what the shelf doesn't have.",
    ],
    challenges: [
      [
        "Slow billing at the counter",
        "Handwritten bills and calculators create queues at the busiest times.",
      ],
      [
        "Stock guesswork",
        "Without records, reordering happens too late or too early.",
      ],
      [
        "No view of what sells",
        "Owners can't see which products and days make the money.",
      ],
      [
        "Invisible to nearby buyers",
        "Customers searching nearby find the competitor with a website and a Maps listing.",
      ],
    ],
    builds: [
      [
        "Billing & inventory",
        "Tillivo: bills in seconds, stock that updates itself, and sales you can see.",
      ],
      [
        "Product catalogue",
        "One product list shared by the counter and the website.",
      ],
      [
        "Online store",
        "A Shopify or WooCommerce store for delivery or pickup orders.",
      ],
      [
        "Local SEO",
        "A Google Business Profile and site details that match, so nearby searches find you.",
      ],
      [
        "WhatsApp ordering",
        "Enquire-on-WhatsApp buttons for shops that sell through chat.",
      ],
      [
        "Reports",
        "Daily and monthly sales reports owners can read on a phone.",
      ],
    ],
    works: ["loop-stock-wear"],
    products: ["tillivo"],
    services: ["shopify-development", "custom-software", "digital-marketing"],
    seo: ["local-seo", "ecommerce-seo"],
    solutions: ["inventory-and-billing", "b2b-ordering-and-catalogues"],
    audience: [
      "Clothing and footwear shops",
      "Grocery and general stores",
      "Electronics and mobile shops",
      "Gift and home décor stores",
      "Pharmacies and cosmetics stores",
    ],
    faqs: [
      [
        "What is Tillivo?",
        "Tillivo is WEFIK's own web-based billing and inventory software for retail: fast billing, stock, sales tracking and a product catalogue.",
      ],
      [
        "Do I need a website if I already use billing software?",
        "If customers search for shops like yours nearby, yes: at least a clear site and a Google Business Profile. An online store is optional.",
      ],
      [
        "Can the online store use the same stock?",
        "Yes. The aim is one product list and one stock figure for the counter and the website.",
      ],
      [
        "Is it hard for staff to learn?",
        "Tillivo was designed so anyone at the counter can make a bill in seconds. We also show your team how to use it.",
      ],
    ],
  },
  {
    slug: "healthcare-and-wellness",
    group: "people",
    name: "Healthcare & Wellness",
    metaTitle: "Healthcare & Clinic Website Development",
    metaDescription:
      "Websites for clinics, wellness brands and healthcare events: appointment requests, doctor and service pages, online stores and patient-friendly design. Built by WEFIK.",
    h1: "Websites for clinics, wellness brands and healthcare organisations",
    intro: [
      "Patients judge a clinic online before they ever call. They want to know who the doctors are, what is treated, where you are and how to book. WEFIK builds healthcare websites that answer those questions calmly and clearly.",
      "Our healthcare work includes the Niva Homoeo natural-healing brand and ADSOC, the international conference platform for AI-driven smart healthcare. Health information must be accurate, so we write with your clinicians, not instead of them.",
    ],
    challenges: [
      [
        "Patients can't find the basics",
        "Timings, location and the booking number are buried or out of date.",
      ],
      [
        "Booking only by phone",
        "Reception lines are busy, and patients give up.",
      ],
      [
        "Trust is everything",
        "A dated site makes a good clinic look careless.",
      ],
      [
        "Health content must be right",
        "Wrong or vague medical claims hurt patients and the clinic's reputation.",
      ],
    ],
    builds: [
      [
        "Clinic websites",
        "Doctor profiles, services, timings and location, built for phones first.",
      ],
      [
        "Appointment requests",
        "Online appointment requests or integration with your booking system.",
      ],
      [
        "Wellness e-commerce",
        "Stores for wellness and homeopathy products where selling online is allowed.",
      ],
      [
        "Conference & event platforms",
        "Programmes, speakers, registration and submissions for medical events.",
      ],
      [
        "Privacy-minded forms",
        "Forms that collect only what is needed and say how it is used.",
      ],
      [
        "Healthcare SEO",
        "Pages for each treatment and location, written with your clinicians.",
      ],
    ],
    works: ["niva-homoeo", "adsoc"],
    products: ["wefu"],
    services: ["web-design", "wordpress-development", "website-maintenance"],
    seo: ["healthcare-seo", "dental-seo", "chiropractor-seo"],
    solutions: ["online-booking-and-enquiries", "ai-customer-support"],
    audience: [
      "Clinics and hospitals",
      "Dental and eye clinics",
      "Physiotherapy and wellness centres",
      "Homeopathy and natural-health brands",
      "Medical conferences and associations",
    ],
    faqs: [
      [
        "Do you write the medical content?",
        "We structure and edit it, but medical facts come from your clinicians and are checked by them before publishing.",
      ],
      [
        "Can patients book appointments online?",
        "Yes, as an appointment request form or through an integration with the booking system you already use.",
      ],
      [
        "Have you built healthcare websites?",
        "Yes: Niva Homoeo, a homeopathy and natural healing brand, and ADSOC 6.0, an international conference on AI-driven smart healthcare.",
      ],
      [
        "Is patient data safe on the website?",
        "We keep forms minimal, use HTTPS, restrict who can see submissions, and avoid collecting medical details on public forms unless your process needs it.",
      ],
    ],
  },
  {
    slug: "education",
    group: "people",
    name: "Education",
    metaTitle: "School, College & EdTech Website Development",
    metaDescription:
      "Websites for colleges, schools, coaching institutes and conferences, plus EdTech platforms with dashboards and progress tracking. WEFIK has built for education in India.",
    h1: "Websites and platforms for colleges, schools and EdTech",
    intro: [
      "Education websites serve many audiences at once: students choosing a course, parents checking facts, faculty, and admissions teams who need enquiries. WEFIK builds sites that keep each of them on the right path.",
      "Our education work ranges from BrainDx, an AI-driven learning platform that tracks student progress, to ADSOC, an international academic conference platform.",
    ],
    challenges: [
      [
        "Too much information, badly organised",
        "Courses, notices, admissions and departments compete for the home page.",
      ],
      [
        "Admissions enquiries get lost",
        "Forms that email one inbox mean slow replies during admission season.",
      ],
      ["Notices go stale", "Out-of-date notices and dates hurt credibility."],
      [
        "Learning tools are scattered",
        "Students juggle several apps for material, tests and progress.",
      ],
    ],
    builds: [
      [
        "Institution websites",
        "Course, department, admission and notice pages that staff can update themselves.",
      ],
      [
        "Admissions enquiries",
        "Enquiry forms routed to the right team, with tracking.",
      ],
      [
        "Learning platforms",
        "Web apps for learning, tests and progress tracking, like BrainDx.",
      ],
      [
        "Conference websites",
        "Programmes, speakers, paper submission and registration.",
      ],
      [
        "Content management",
        "A CMS so notices and events can be posted without a developer.",
      ],
      [
        "Education SEO",
        "Course pages that rank for what students and parents search.",
      ],
    ],
    works: ["braindx", "adsoc", "gnit-guru-nanak-institute-of-technology"],
    products: [],
    services: ["web-app-development", "wordpress-development", "ui-ux-design"],
    seo: ["seo-services", "local-seo"],
    solutions: ["online-booking-and-enquiries", "ai-customer-support"],
    audience: [
      "Colleges and universities",
      "Schools",
      "Coaching and training institutes",
      "EdTech startups",
      "Academic conferences",
    ],
    faqs: [
      [
        "Can our staff update notices themselves?",
        "Yes. We set up a content management system so notices, events and results can be posted without a developer.",
      ],
      [
        "Can you build a learning platform, not just a website?",
        "Yes. BrainDx, an AI-driven education platform with progress tracking, is one of our case studies.",
      ],
      [
        "Do you build conference websites?",
        "Yes, for example ADSOC 6.0, an international conference platform with programme and registration.",
      ],
      [
        "Can admission enquiries go to different departments?",
        "Yes. Forms can route by course or department and keep a record so nothing is missed.",
      ],
    ],
  },
  {
    slug: "legal-and-professional-services",
    group: "services",
    name: "Legal & Professional Services",
    metaTitle: "Website Development for Law Firms, CAs & Consultants",
    metaDescription:
      "Professional websites for law firms, chartered accountants and consultants: practice areas, team profiles, enquiry forms and client trust. Built by WEFIK.",
    h1: "Websites for law firms, accountants and consultants",
    intro: [
      "People hire a lawyer, accountant or consultant they trust, and the website is often where that trust starts or stops. WEFIK builds calm, credible sites that explain practice areas clearly and make it easy to get in touch.",
      "We built the website for R. Jayabalan, a legal firm in Johor Bahru, Malaysia, presenting its practice areas and making enquiries simple.",
    ],
    challenges: [
      [
        "Expertise is hard to show",
        "Practice areas listed in one line don't tell clients you handle their problem.",
      ],
      [
        "Enquiries need care",
        "Prospective clients want discretion and a clear next step.",
      ],
      [
        "Credibility signals are missing",
        "No team profiles, credentials or published thinking.",
      ],
      [
        "Local competition",
        "Clients search for help near them, and the firms with clear sites win.",
      ],
    ],
    builds: [
      [
        "Practice-area pages",
        "One page per area of work, written in plain language for clients.",
      ],
      [
        "Team profiles",
        "Partners and staff with qualifications and areas of focus.",
      ],
      [
        "Confidential enquiries",
        "Simple, secure enquiry forms with clear expectations on replies.",
      ],
      [
        "Insights & articles",
        "A publishing section for updates and guides that build authority.",
      ],
      ["Client CRM", "Enquiries recorded and followed up in a CRM."],
      [
        "Local SEO",
        "Practice and location pages that match how clients search.",
      ],
    ],
    works: ["r-jayabalan-legal-services"],
    products: ["wefu"],
    services: ["web-design", "wordpress-development", "crm-solutions"],
    seo: ["law-firm-seo", "local-seo"],
    solutions: ["online-booking-and-enquiries", "ai-customer-support"],
    audience: [
      "Law firms and advocates",
      "Chartered accountants and tax consultants",
      "Business and management consultants",
      "Recruitment and HR consultancies",
      "Financial advisers",
    ],
    faqs: [
      [
        "Have you built a law firm website?",
        "Yes: R. Jayabalan, a legal firm in Johor Bahru, Malaysia. The case study is on our works page.",
      ],
      [
        "Are there rules about how lawyers can advertise?",
        "In many places, including India, there are. We design information-led sites and you confirm the wording suits your professional body's rules.",
      ],
      [
        "Can clients book a consultation online?",
        "Yes, through a consultation request form or a calendar booking integration.",
      ],
      [
        "Can we publish articles ourselves?",
        "Yes. We set up a simple publishing section you can update without a developer.",
      ],
    ],
  },
  {
    slug: "property-and-construction",
    group: "services",
    name: "Property & Construction",
    metaTitle: "Website Development for Construction & Property Companies",
    metaDescription:
      "Websites for construction companies, developers, industrial estates and contractors: projects, availability, enquiries and quote requests. Built by WEFIK.",
    h1: "Websites for construction, property and contracting companies",
    intro: [
      "In construction and property, the website does the first site visit. Buyers and clients want to see finished work, check what is available and ask for a quote. WEFIK builds sites that show projects well and turn interest into enquiries.",
      "We built the website for Nelson Park, an industrial estate in Cramlington, UK, with unit availability, and for Retrosan, a Vienna restoration contractor handling water, fire and mould damage.",
    ],
    challenges: [
      [
        "Projects don't look their best",
        "Great work shown in a few small photos undersells it.",
      ],
      [
        "Availability goes out of date",
        "Units or plots shown as free when they are not waste everyone's time.",
      ],
      [
        "Quote requests lack details",
        "Vague enquiries mean calls back and forth before a quote.",
      ],
      [
        "Local competition",
        "Clients search for contractors nearby and call the first credible result.",
      ],
    ],
    builds: [
      ["Project portfolios", "Project pages with photos, scope and location."],
      [
        "Availability listings",
        "Units, plots or properties with status you can update yourself.",
      ],
      [
        "Structured quote requests",
        "Forms that collect the details you need to quote first time.",
      ],
      [
        "Service pages",
        "One page per service, such as renovation, waterproofing or restoration.",
      ],
      ["Lead tracking", "Enquiries in one place, with follow-up."],
      ["Local SEO", "Service and area pages for the places you work."],
    ],
    works: ["nelson-park", "retrosan"],
    products: [],
    services: ["web-design", "wordpress-development", "crm-solutions"],
    seo: ["construction-company-seo", "real-estate-seo", "paving-company-seo"],
    solutions: ["online-booking-and-enquiries"],
    audience: [
      "Construction companies and contractors",
      "Real estate developers",
      "Industrial estates and property managers",
      "Interior designers and architects",
      "Restoration and waterproofing companies",
    ],
    faqs: [
      [
        "Can we update property availability ourselves?",
        "Yes. Listings and their status are managed in a CMS, as we did for Nelson Park's unit availability.",
      ],
      [
        "Can the site collect project details for a quote?",
        "Yes. Quote forms can ask for project type, size, location and photos so you can quote faster.",
      ],
      [
        "Have you built for this industry?",
        "Yes: Nelson Park industrial estate in the UK and Retrosan, a restoration contractor in Vienna.",
      ],
      [
        "Do you also do SEO for contractors?",
        "Yes. See our construction company and real estate SEO services.",
      ],
    ],
  },
  {
    slug: "home-and-local-services",
    group: "services",
    name: "Home & Local Services",
    metaTitle: "Website Development for Repair & Home Service Businesses",
    metaDescription:
      "Websites for repair, cleaning, plumbing, HVAC and other local service businesses: service pages, booking requests, quick-call buttons and local SEO. Built by WEFIK.",
    h1: "Websites for repair and home service businesses",
    intro: [
      "When something breaks, people search, compare two or three sites and call. A home-service website has to load fast on a phone, show what you fix and where, and make the call or booking effortless. That is what WEFIK builds.",
      "We built a WordPress website for a home appliance repair business with service pages, a quick-service request form and partner sign-up, and the Retrosan site for a damage restoration company.",
    ],
    challenges: [
      [
        "Searchers decide in seconds",
        "A slow or confusing site on a phone loses the job to the next result.",
      ],
      [
        "Requests miss details",
        "Without the appliance, problem and address, every job starts with a call back.",
      ],
      [
        "Service areas are unclear",
        "Customers don't know if you cover their area.",
      ],
      [
        "Reviews aren't visible",
        "Good work goes unseen without reviews on Google and the site.",
      ],
    ],
    builds: [
      [
        "Fast mobile sites",
        "Pages that load quickly with call and WhatsApp buttons always in reach.",
      ],
      [
        "Service request forms",
        "Forms for the item, problem, address and preferred time.",
      ],
      [
        "Service and area pages",
        "A page for each service and the areas you cover.",
      ],
      [
        "Partner and technician sign-up",
        "Forms to recruit technicians or partners.",
      ],
      [
        "Booking management",
        "Requests collected and tracked so none are missed.",
      ],
      ["Local SEO", "Business Profile, reviews and local pages that match."],
    ],
    works: ["appliance-repair-service-website", "retrosan"],
    products: ["wefu"],
    services: ["web-design", "wordpress-development", "digital-marketing"],
    seo: ["local-seo", "plumber-seo", "hvac-seo"],
    solutions: ["online-booking-and-enquiries", "ai-customer-support"],
    audience: [
      "Appliance and electronics repair",
      "Plumbers and electricians",
      "AC and HVAC services",
      "Cleaning and pest control",
      "Restoration and waterproofing",
    ],
    faqs: [
      [
        "Can customers request a service online?",
        "Yes. A request form collects the item, the problem, the address and a preferred time, and sends it to you instantly.",
      ],
      [
        "Have you built a repair business website?",
        "Yes, a WordPress site for a home appliance repair business with service, request and partner forms.",
      ],
      [
        "Will it work well on phones?",
        "Phones come first: most service searches happen on a phone, often in a hurry.",
      ],
      [
        "Can you help us get reviews?",
        "We set up your Google Business Profile and a simple way to ask happy customers for reviews. We never write or buy reviews.",
      ],
    ],
  },
  {
    slug: "saas-and-technology",
    group: "tech",
    name: "SaaS & Technology",
    metaTitle: "Website & Web App Development for SaaS and Tech Companies",
    metaDescription:
      "Marketing websites, product sites and web apps for SaaS and technology companies, from a company that builds its own SaaS products. WEFIK, Kolkata.",
    h1: "Websites and web apps for SaaS and technology companies",
    intro: [
      "Software companies need a website that explains a complex product simply and turns visitors into trials and demos. WEFIK builds those sites, and because we build our own SaaS products, we also build the apps behind them.",
      "Our technology clients include Market Dojo, a UK eSourcing and procurement software company, and FrontRunner Professional, a funeral-home technology company. Our own products include WeClip, Tillivo, WEFIK HRMS and WeFu.",
    ],
    challenges: [
      [
        "Complex products, unclear pages",
        "Feature lists don't tell buyers what problem the product solves.",
      ],
      [
        "Few demos from lots of traffic",
        "Visitors leave without a clear next step.",
      ],
      [
        "Marketing can't update the site",
        "Every change waits for a developer.",
      ],
      [
        "The app and the site drift apart",
        "Product screenshots and claims go out of date.",
      ],
    ],
    builds: [
      [
        "SaaS marketing websites",
        "Product, pricing, use-case and comparison pages built to convert.",
      ],
      [
        "Demo and trial flows",
        "Clear calls to action, booking for demos and trial sign-up.",
      ],
      [
        "Web apps and dashboards",
        "Next.js and React apps, admin panels and customer portals.",
      ],
      [
        "CMS for marketing",
        "A CMS so your team can publish pages and posts themselves.",
      ],
      [
        "Integrations",
        "CRM, analytics and product integrations wired up properly.",
      ],
      [
        "Technical SEO",
        "Fast, crawlable sites, including JavaScript-heavy ones.",
      ],
    ],
    works: ["market-dojo", "frontrunner-pro", "funnel-pixels"],
    products: ["weclip", "wefik-hrms", "wefu"],
    services: ["web-app-development", "web-development", "ui-ux-design"],
    seo: ["technical-seo", "nextjs-seo", "react-seo"],
    solutions: ["hr-and-employee-portals", "ai-customer-support"],
    audience: [
      "SaaS startups",
      "Software and IT companies",
      "Agencies and marketing firms",
      "Product teams needing a marketing site",
      "Founders building a first product",
    ],
    faqs: [
      [
        "Can you build our product, not just the website?",
        "Yes. We design and build web apps and SaaS platforms; our own products, such as WeClip and WEFIK HRMS, are built the same way.",
      ],
      [
        "Which technology do you use?",
        "Mostly Next.js and React for sites and apps, and WordPress where a client's team prefers it. We choose per project.",
      ],
      [
        "Have you worked with international tech companies?",
        "Yes, including Market Dojo in the UK and Funnel Pixels in Canada.",
      ],
      [
        "Can our marketing team edit the site?",
        "Yes. We set up a CMS so they can publish without a developer.",
      ],
    ],
  },
];

export const getIndustry = (slug) => INDUSTRIES.find((i) => i.slug === slug);
