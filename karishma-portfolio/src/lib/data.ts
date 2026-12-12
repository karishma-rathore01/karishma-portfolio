/**
 * Single source of truth for portfolio content.
 * Every fact below comes from Karishma Rathore's resume — nothing is invented.
 */

export const profile = {
  name: "Karishma Rathore",
  firstName: "Karishma",
  lastName: "Rathore",
  title: "Computer Science Graduate | Python Developer | Computer Vision & Data Analytics",
  tagline: "I build intelligent systems that turn complex problems into meaningful solutions.",
  location: "Bhilai, Chhattisgarh, India",
  email: "karishmar1010@gmail.com",
  linkedin: "https://linkedin.com/in/karishma-rathore",
  github: "https://github.com/karishma-rathore01",
  resume: "/Karishma_Rathore_Resume.pdf",
  intro:
    "I'm a Computer Science graduate with hands-on experience in Python development, computer vision and data analytics. I enjoy building practical applications, exploring intelligent systems and transforming complex datasets into meaningful insights.",
} as const;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const nav = [
  { id: "about", label: "About" },
  { id: "skills", label: "Stack" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "research", label: "Research" },
  { id: "contact", label: "Contact" },
] as const;

export type SkillGroupId = "prog" | "cv" | "data" | "db" | "dev" | "core";

export interface Skill {
  name: string;
  group: SkillGroupId;
  note: string;
}

export const skillGroups: { id: SkillGroupId; label: string }[] = [
  { id: "prog", label: "Programming" },
  { id: "cv", label: "Computer Vision" },
  { id: "data", label: "Data & Analytics" },
  { id: "db", label: "Database" },
  { id: "dev", label: "Development" },
  { id: "core", label: "Core CS" },
];

export const skills: Skill[] = [
  { name: "Python", group: "prog", note: "Primary language — used across the ANPR, crime-analytics and travel-guide projects." },
  { name: "C++", group: "prog", note: "Systems-level programming and data-structure practice." },
  { name: "SQL", group: "prog", note: "Querying and shaping structured data for analysis." },

  { name: "OpenCV", group: "cv", note: "Preprocessing, contour detection and plate localisation in the ANPR pipeline." },
  { name: "Tesseract OCR", group: "cv", note: "Character recognition stage that turns segmented plates into text." },
  { name: "Image Processing", group: "cv", note: "Thresholding, filtering and morphology to handle lighting and angle variation." },

  { name: "Pandas", group: "data", note: "Cleaning and transforming raw datasets for the crime data dashboard." },
  { name: "NumPy", group: "data", note: "Numerical arrays underpinning image and tabular computation." },
  { name: "Matplotlib", group: "data", note: "Trend and hotspot visualisations in the crime data dashboard." },
  { name: "Data Visualization", group: "data", note: "Turning cleaned data into clear, actionable visual insights." },

  { name: "MySQL", group: "db", note: "Relational database design and querying." },
  { name: "DBMS", group: "db", note: "Normalisation, transactions and relational modelling fundamentals." },

  { name: "REST APIs", group: "dev", note: "Third-party API integration in the travel guide application." },
  { name: "Web Scraping", group: "dev", note: "Gathering real-time travel information from the web." },
  { name: "Git", group: "dev", note: "Version control for every project." },
  { name: "GitHub", group: "dev", note: "Hosting and sharing project repositories." },
  { name: "VS Code", group: "dev", note: "Primary development environment." },
  { name: "Jira", group: "dev", note: "Issue and task tracking." },

  { name: "OOP", group: "core", note: "Object-oriented design for maintainable, modular code." },
  { name: "Data Structures", group: "core", note: "Choosing the right structure for performance and clarity." },
  { name: "Algorithms", group: "core", note: "Problem solving through algorithmic thinking." },
  { name: "Computer Vision", group: "core", note: "Applied in ANPR and in published homography research." },
  { name: "ML Fundamentals", group: "core", note: "Foundations certified through Machine Learning using Python (Simplilearn)." },
];

export interface Project {
  id: string;
  index: string;
  title: string;
  short: string;
  stack: string[];
  overview: string;
  problem: string;
  implementation: string[];
  capabilities: string[];
  repo: string;
}

export const projects: Project[] = [
  {
    id: "anpr",
    index: "01",
    title: "Automatic Number Plate Recognition",
    short: "ANPR",
    stack: ["Python", "OpenCV", "Tesseract OCR"],
    overview:
      "An end-to-end real-time number plate recognition pipeline covering image preprocessing, plate localisation, character segmentation and OCR-based text extraction.",
    problem:
      "Identifying vehicles automatically from camera frames, where lighting, viewing angle and plate format vary from one frame to the next.",
    implementation: [
      "Preprocessing to normalise contrast and suppress noise before detection.",
      "Plate localisation to isolate the candidate plate region in the frame.",
      "Character segmentation to split the plate into individual glyphs.",
      "Tesseract OCR to convert the segmented characters into text.",
    ],
    capabilities: [
      "Image preprocessing",
      "Plate localisation",
      "Character segmentation",
      "OCR-based recognition",
      "Varied lighting, angles & plate formats",
    ],
    repo: "https://github.com/karishma-rathore01/ANPR",
  },
  {
    id: "crime",
    index: "02",
    title: "Crime Data Dashboard",
    short: "Crime Analytics",
    stack: ["Python", "Pandas", "Matplotlib"],
    overview:
      "An interactive analytics dashboard that visualises crime trends and identifies hotspot regions from structured datasets.",
    problem:
      "Raw crime records are hard to read at a glance. Patterns over time and concentrations by region need to surface quickly to be actionable.",
    implementation: [
      "Cleaned raw datasets — handling inconsistencies and missing values with Pandas.",
      "Transformed records into time-series and region-level aggregates.",
      "Visualised trends and hotspots with Matplotlib.",
      "Framed the output around clear, actionable insights.",
    ],
    capabilities: ["Dataset cleaning", "Data transformation", "Trend visualisation", "Hotspot analysis", "Actionable insights"],
    repo: "https://github.com/karishma-rathore01/crime_data_dashboard",
  },
  {
    id: "travel",
    index: "03",
    title: "Travel Guide Application",
    short: "Travel Guide",
    stack: ["Python", "REST APIs", "Web Scraping"],
    overview:
      "A travel recommendation application that integrates third-party APIs and web scraping to provide personalised, real-time travel information.",
    problem:
      "Travel information is scattered across many services. Pulling it together into one personalised view saves travellers from stitching it up themselves.",
    implementation: [
      "Integrated third-party REST APIs for live travel data.",
      "Scraped the web for information not exposed through APIs.",
      "Merged both sources into personalised recommendations.",
      "Served real-time results for the traveller's query.",
    ],
    capabilities: ["API integration", "Web scraping", "Data merging", "Personalised recommendations", "Real-time information"],
    repo: "https://github.com/karishma-rathore01/travel_guide",
  },
];

export const experience = [
  {
    org: "NTPC",
    orgFull: "National Thermal Power Corporation",
    role: "Intern",
    points: [
      "Developed a Python/OpenCV-based Automatic Number Plate Recognition module for vehicle identification.",
      "Contributed to plant vehicle-access tracking.",
      "Applied image preprocessing and OCR in a real operational environment.",
    ],
    tags: ["Python", "OpenCV", "OCR"],
  },
  {
    org: "SECL",
    orgFull: "South Eastern Coalfields Limited",
    role: "Intern",
    points: [
      "Supported Human Resource Department operations.",
      "Organised and digitised employee records to improve data accessibility.",
      "Gained exposure to organisational workflows, data handling and cross-team coordination.",
    ],
    tags: ["Data handling", "Digitisation"],
  },
  {
    org: "CodeLoom",
    orgFull: "CodeLoom Hackathon",
    role: "Volunteer",
    points: [
      "Coordinated event logistics for a technical hackathon.",
      "Supported 50+ participants through the event.",
      "Contributed to event coordination and teamwork.",
    ],
    tags: ["Coordination", "Teamwork"],
  },
] as const;

export const publication = {
  title: "Homography-Based Restricted Zone Detection",
  journal: "IJRASET",
  journalFull: "International Journal for Research in Applied Science & Engineering Technology",
  summary:
    "Research involving computer vision and homography transformation techniques for restricted-area monitoring and detection.",
  keywords: ["Computer vision", "Homography", "Perspective transform", "Restricted-area monitoring"],
} as const;

export const education = [
  {
    degree: "B.Tech, Computer Science",
    school: "Shri Shankaracharya Technical Campus, Bhilai",
    year: "May 2026",
    score: "CGPA 7.34",
  },
  {
    degree: "Higher Secondary (HSC)",
    school: "Kendriya Vidyalaya NTPC No. 2, Korba",
    year: "2022",
    score: "65%",
  },
  {
    degree: "Secondary (SSC)",
    school: "Kendriya Vidyalaya NTPC No. 2, Korba",
    year: "2020",
    score: "76.2%",
  },
] as const;

export const certifications = [
  { name: "Google Foundations of Cybersecurity", issuer: "Coursera" },
  { name: "Python Essentials 1", issuer: "Cisco Networking Academy" },
  { name: "Machine Learning using Python", issuer: "Simplilearn" },
] as const;
