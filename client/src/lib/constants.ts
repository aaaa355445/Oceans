export const SECTORS = [
  "AI & Deeptech",
  "Agritech",
  "Automobiles",
  "Climate & Sustainability",
  "Consumer Tech",
  "Content & Media",
  "Education and Training",
  "Employment",
  "EV & Renewables",
  "Financial Services",
  "Healthcare",
  "Hospitality, QSR & Food",
  "Human Resources",
  "India GDP",
  "India Stack",
  "Industrials, Materials & Manufacturing",
  "Infrastructure & Security",
  "Insurance",
  "IT & Outsourcing",
  "Jewelry",
  "National Infrastructure",
  "National Security",
  "Natural Resources",
  "Real Estate",
  "Research & Development",
  "Retail",
  "Social & Advertising",
  "Software",
  "Space & Aerospaces",
  "Telecom",
  "Travel & Tourism",
  "Venture Capital & Private Equity",
] as const;

export const SUB_SECTORS = [
  "AI & Analytics",
  "Adtech",
  "Advanced Manufacturing",
  "Agri Supply Chain",
  "Asset based Financing",
  "Automation & Robotics",
  "Aviation",
  "Blockchain",
  "Carbon & Circular Economy",
  "Connected Vehicles",
  "Creator Economy",
  "Cybersecurity",
  "D2C & E-commerce",
  "Digital Health",
  "Digital Inclusion",
  "Digital Payments",
  "EV Infrastructure",
  "Enterprise SaaS",
  "Foodtech",
  "Gaming",
  "Insurtech",
  "Last-Mile Delivery",
  "Online Learning",
  "Property Management",
  "Space Technology",
  "Wealthtech",
] as const;

export const AUTHORS = [
  "Accel",
  "Peak XV",
  "Elevation Capital",
  "Blume Ventures",
  "BCG",
  "Bain & Company",
  "Omnivore",
  "Lightspeed",
  "Matrix Partners",
  "Lumikai",
  "Kalaari Capital",
  "Hashed Emergent",
  "Fireside Ventures",
  "Omidyar Network",
] as const;

export const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020] as const;

export const REPORT_TYPES = ["Thesis", "Market Map", "Deep Dive", "Industry Pulse"] as const;

export const LOGOS: { name: string; file: string }[] = [
  { name: "Accel", file: "accel.png" },
  { name: "Peak XV", file: "peakxv.png" },
  { name: "Lightspeed", file: "lightspeed.svg" },
  { name: "Chiratae", file: "chiratae.png" },
  { name: "DST Global", file: "dstglobal.png" },
  { name: "ChrysCapital", file: "chryscapital.png" },
  { name: "ICICI Venture", file: "iciciventure.jpg" },
  { name: "Kedaara", file: "kedaara.svg" },
  { name: "Apax", file: "apax.svg" },
  { name: "WestBridge Capital", file: "westbridge.png" },
  { name: "Blume Ventures", file: "blume.png" },
  { name: "Elevation Capital", file: "elevation.png" },
  { name: "Z47", file: "z47.png" },
  { name: "Titan Capital", file: "titan.png" },
  { name: "3one4 Capital", file: "3one4.png" },
  { name: "TPG", file: "tpg.png" },
  { name: "Bain Capital", file: "baincapital.png" },
  { name: "TVS Capital", file: "tvscapital.png" },
  { name: "InfoEdge Ventures", file: "infoedge.png" },
  { name: "RTP Global", file: "rtpglobal.png" },
  { name: "Nexus", file: "nexus.png" },
  { name: "South Park Commons", file: "southparkcommons.png" },
  { name: "Sorin", file: "sorin.png" },
  { name: "Sofina", file: "sofina.png" },
  { name: "Baring PE Partners", file: "baringpe.png" },
  { name: "Waterbridge Ventures", file: "waterbridge.png" },
  { name: "Together", file: "together.png" },
  { name: "Temasek", file: "temasek.png" },
  { name: "GIC", file: "gic.png" },
  { name: "TA Associates", file: "taassociates.png" },
  { name: "Steadview Capital", file: "steadview.png" },
  { name: "Lightbox", file: "lightbox.png" },
  { name: "Eight Roads", file: "eightroads.png" },
  { name: "Fireside Ventures", file: "firesideventures.png" },
];

export const TEAM_MEMBERS = [
  {
    name: "Ayush Mittal",
    role: "Co-founder",
    subtitle: "Private Equity at Bain & Company",
    initials: "AM",
    linkedin: "https://www.linkedin.com/in/ayushmittal22/",
    photo: "image_1772787470227.png",
    slug: "ayush-mittal",
    location: "Mexico City, Mexico",
    bio: "Ayush is a co-founder of Oceans and works at Bain & Company, where he advises on strategy, private equity, and M&A across some of India's fastest-moving sectors. Before Bain, he sharpened his instinct for markets at Redseer, going deep on the data behind India's internet and consumer economy. He's also one of the most active voices on the Indian startup and investment ecosystem — writing constantly about venture, private equity, IPOs, and deeptech — and that obsession with finding great ideas in India is exactly what led him to build Oceans.",
    story: [
      "Before Oceans existed as a community, it existed as a frustration. Ayush had spent years in PE watching brilliant investors operate in silos — sharing deal flow over coffee but never at scale. The best minds in Indian investing were scattered across WhatsApp groups full of noise, LinkedIn posts nobody read, and conferences where everyone exchanged cards but rarely stayed in touch.",
      "The idea for Oceans came from a simple question: what if India's best VCs actually had a room where they could talk openly? No posturing, no pitch decks, no service providers lurking. Just investors helping investors.",
      "Ayush co-founded Oceans to build that room. He's responsible for the community's curation philosophy — the belief that a smaller, higher-quality network will always outperform a larger, noisier one. Every admission decision runs through the same filter: will this person make the room better?",
      "When he's not building Oceans, Ayush is deep in the weeds of Indian private markets, tracking sector rotations and helping portfolio companies think through growth strategy.",
    ],
  },
  {
    name: "Arun Biju",
    role: "Co-founder",
    subtitle: "Startup Consultant",
    initials: "AB",
    linkedin: "https://www.linkedin.com/in/the-arun-biju/",
    photo: "image_1772787504429.png",
    slug: "arun-biju",
    location: "Jaipur, India",
    bio: "Arun is a startup consultant who has worked with early-stage companies across sectors — helping founders navigate everything from fundraising strategy to go-to-market execution. He understands the startup ecosystem from the operator's side, which gives Oceans a unique perspective on what investors actually need.",
    story: [
      "Arun's path to Oceans wasn't through finance — it was through the trenches. He spent years working directly with founders, helping them build pitch narratives, structure rounds, and figure out which investors were worth talking to. Along the way, he noticed something: the best founders always had access to the best investors, but the reverse wasn't always true.",
      "Good VCs were often making decisions with incomplete information — relying on fragmented market intel, second-hand sector knowledge, and the occasional conference panel. There was no single place where investors could pressure-test their theses with peers who were equally deep in the market.",
      "That insight became one of the founding principles of Oceans. Arun co-founded the community to create a space where investors could access the kind of candid, real-time intelligence that used to require years of relationship-building.",
      "At Oceans, Arun drives community engagement and ensures the conversations stay substantive. He's the one making sure the group stays focused on signal — not noise.",
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: "What is Oceans?",
    answer: "Oceans is India's most curated invite-only community of VC/PE professionals. We bring together approximately 400 members from 350+ funds, creating a curated network for high-quality deal flow, candid discussion, and exclusive events."
  },
  {
    question: "Who can join?",
    answer: "Membership is exclusively for professionals working in venture capital, private equity, growth equity, and related investment roles at established funds. We maintain a rigorous vetting process to ensure the quality and relevance of our community."
  },
  {
    question: "How does invite-only work?",
    answer: "New members can only join through an invitation from an existing member or by being approved through our membership application process. Each application is reviewed by our team to ensure alignment with the community's standards and values."
  },
  {
    question: "How do events work?",
    answer: "Oceans hosts exclusive events featuring top industry professionals, founders, and investors. Events range from intimate roundtables to larger conferences, covering topics like deal sourcing, sector deep dives, and portfolio management."
  },
  {
    question: "How do I contact the team?",
    answer: "You can reach us through the Contact page on our website. Whether you're interested in membership or partnerships, our team typically responds within 24-48 hours."
  },
  {
    question: "Privacy and confidentiality basics",
    answer: "We take privacy extremely seriously. Member information is never shared externally. Discussions within the community are governed by strict confidentiality norms. All data is encrypted and stored securely in compliance with applicable regulations."
  },
] as const;
