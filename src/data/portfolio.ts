import type { Language } from "@/components/language-provider";
import { projectStories } from "./project-stories";

export type LocalizedText = Record<Language, string>;
export const text = (value: LocalizedText, language: Language) => value[language];
export const ui = (language: Language, en: string, km: string) => language === "en" ? en : km;
const l = (en: string, km: string): LocalizedText => ({ en, km });
export type ProjectCategory = "Professional" | "Web Applications" | "Automation";
export type Accent = "blue" | "purple" | "mint";
export interface Project { slug: string; number: string; category: ProjectCategory; accent: Accent; featured: boolean; title: LocalizedText; description: LocalizedText; challenge: LocalizedText; solution: LocalizedText; features: Record<Language, string[]>; responsibilities: Record<Language, string[]>; technologies: string[]; role?: LocalizedText; period?: LocalizedText; context?: LocalizedText; confidentialityNote?: LocalizedText; repoUrl?: string; liveUrl?: string; }
export type SkillCategory = "frontend" | "backend" | "database" | "devops" | "tools";
export interface SkillBranch { title: LocalizedText; items: string[]; category?: SkillCategory }
export interface SkillGroup { number: string; title: LocalizedText; description: LocalizedText; items: string[]; branches?: SkillBranch[] }
export interface Experience { role: LocalizedText; organization: string; period: LocalizedText; description: LocalizedText; points: Record<Language, string[]>; technologies: string[] }
export interface Education { credential: LocalizedText; institution: string; period: LocalizedText }

export const profile = { name: "Chhea Chhouy", khmerName: "ឈយ ឈា", mark: "CC.", portraitUrl: "/images/chhea-portrait.jpg", email: "chheadeveloper@gmail.com", resumeUrl: "/resume.pdf", location: "Phnom Penh, Cambodia", socials: [{ label: "GitHub", href: "https://github.com/chhouychhea012-KD" }, { label: "LinkedIn", href: "https://www.linkedin.com/in/chhea-chhouy-337667374/" }], title: l("Full-Stack Developer", "អ្នកអភិវឌ្ឍន៍ Full-Stack"), tagline: l("Full-Stack Developer creating thoughtful web applications, internal platforms, and practical tools — from interface to deployment.", "អ្នកអភិវឌ្ឍន៍ Full-Stack ដែលបង្កើតកម្មវិធីវេប វេទិកាផ្ទៃក្នុង និងឧបករណ៍ជាក់ស្តែង ចាប់ពីចំណុចប្រទាក់រហូតដល់ការដាក់ឱ្យប្រើប្រាស់។"), about: l("I'm Chhea Chhouy, a full-stack developer building web apps that make everyday work simpler.", "ខ្ញុំបាទ ឈយ ឈា ជាអ្នកអភិវឌ្ឍន៍ Full-Stack ដែលបង្កើតកម្មវិធីវេប ដើម្បីធ្វើឱ្យការងារប្រចាំថ្ងៃកាន់តែងាយស្រួល។"), aboutSecondary: l("From CRM and education platforms to secure APIs and cloud deployment, I connect the pieces into reliable products.", "ពីប្រព័ន្ធ CRM និងវេទិកាអប់រំ ដល់ APIs មានសុវត្ថិភាព និងការដាក់ប្រើលើ Cloud ខ្ញុំភ្ជាប់ផ្នែកទាំងនេះទៅជាផលិតផលដែលអាចទុកចិត្តបាន។") };

const frontendBranches: SkillBranch[] = [
  { title: l("Frameworks", "ក្របខណ្ឌអភិវឌ្ឍន៍"), items: ["Next.js", "React.js", "Vue.js"] },
  { title: l("Programming language", "ភាសាសរសេរកម្មវិធី"), items: ["JavaScript"] },
  { title: l("UI libraries", "បណ្ណាល័យ UI"), items: ["Material UI", "Tailwind CSS", "Bootstrap 5"] },
  { title: l("Styling & structure", "រចនាប័ទ្ម និងរចនាសម្ព័ន្ធ"), items: ["HTML & CSS", "SASS"] },
];


const backendBranches: SkillBranch[] = [
  { title: l("Frameworks", "ក្របខណ្ឌអភិវឌ្ឍន៍"), items: ["Java Spring Boot", "Laravel", "Flask"] },
  { title: l("Runtime & languages", "Runtime និងភាសាកម្មវិធី"), items: ["Node.js", "PHP", "C#", "Python"] },
  { title: l("API development", "ការអភិវឌ្ឍ API"), items: ["REST APIs"] },
  { title: l("Identity & security", "អត្តសញ្ញាណ និងសុវត្ថិភាព"), items: ["Keycloak", "OAuth 2.0"] },
];
const dataBranches: SkillBranch[] = [
  { title: l("Relational databases", "មូលដ្ឋានទិន្នន័យទំនាក់ទំនង"), category: "database", items: ["PostgreSQL", "Oracle", "MySQL", "SQLite"] },
  { title: l("Managed data services", "សេវាគ្រប់គ្រងទិន្នន័យ"), category: "database", items: ["Firebase", "AWS RDS"] },
  { title: l("Compute & storage", "ការគណនា និងការផ្ទុក"), category: "devops", items: ["AWS EC2", "AWS S3"] },
  { title: l("Deployment & delivery", "ការដាក់ឱ្យប្រើប្រាស់"), category: "devops", items: ["Linux (Ubuntu)", "Nginx", "Cloudflare"] },
];
const toolBranches: SkillBranch[] = [
  { title: l("Version control", "ការគ្រប់គ្រងកំណែ"), items: ["Git & GitHub"] },
  { title: l("Development tools", "ឧបករណ៍អភិវឌ្ឍន៍"), items: ["VS Code", "IntelliJ IDEA", "Postman"] },
  { title: l("Planning & design", "ការរៀបចំផែនការ និងរចនា"), items: ["Jira", "Asana", "Figma"] },
  { title: l("Reporting & content", "របាយការណ៍ និងមាតិកា"), items: ["Chart.js", "Power BI", "WordPress"] },
];

export const skillGroups: SkillGroup[] = [
  { number: "01", title: l("Frontend", "ផ្នែកខាងមុខ"), description: l("Interfaces and user experience", "ចំណុចប្រទាក់ និងបទពិសោធន៍អ្នកប្រើប្រាស់"), items: frontendBranches.flatMap(branch => branch.items), branches: frontendBranches },
  { number: "02", title: l("Backend", "ផ្នែកខាងក្រោយ"), description: l("APIs, applications and secure systems", "APIs កម្មវិធី និងប្រព័ន្ធមានសុវត្ថិភាព"), items: backendBranches.flatMap(branch => branch.items), branches: backendBranches },
  { number: "03", title: l("Data & Cloud", "ទិន្នន័យ និង Cloud"), description: l("Databases, deployment and services", "មូលដ្ឋានទិន្នន័យ ការដាក់ឱ្យប្រើប្រាស់ និងសេវាកម្ម"), items: dataBranches.flatMap(branch => branch.items), branches: dataBranches },
  { number: "04", title: l("Tools & Workflow", "ឧបករណ៍ និងដំណើរការ"), description: l("Collaborative product delivery", "ការបង្កើតផលិតផលដោយសហការ"), items: toolBranches.flatMap(branch => branch.items), branches: toolBranches },
];

const project = (slug: string, number: string, category: ProjectCategory, accent: Accent, title: LocalizedText, description: LocalizedText, technologies: string[], period?: LocalizedText, role?: LocalizedText, context?: LocalizedText): Project => ({ slug, number, category, accent, featured: number === "01" || number === "02" || number === "03", title, description, technologies, period, role, context, challenge: l("The work required a practical, reliable solution that fits real users and workflows.", "គម្រោងត្រូវការដំណោះស្រាយជាក់ស្តែង ដែលអាចទុកចិត្តបាន និងសមស្របនឹងអ្នកប្រើប្រាស់ និងលំហូរការងារ។"), solution: l("Designed and implemented a focused solution using the listed technologies and collaborative delivery practices.", "បានរចនា និងអនុវត្តដំណោះស្រាយដែលផ្តោតលើតម្រូវការដោយប្រើបច្ចេកវិទ្យាដែលបានរាយ និងការសហការក្នុងការបង្កើត។"), features: { en: ["Practical workflow support", "Clear interface", "Structured data handling", "Deployment-ready implementation"], km: ["គាំទ្រលំហូរការងារជាក់ស្តែង", "ចំណុចប្រទាក់ច្បាស់លាស់", "គ្រប់គ្រងទិន្នន័យមានរចនាសម្ព័ន្ធ", "អនុវត្តរួចរាល់សម្រាប់ដាក់ប្រើ"] }, responsibilities: { en: ["Planning and implementation", "Interface and system development", "Team collaboration"], km: ["ផែនការ និងអនុវត្ត", "អភិវឌ្ឍចំណុចប្រទាក់ និងប្រព័ន្ធ", "សហការក្នុងក្រុម"] }, ...projectStories[slug] });

export const projects: Project[] = [
  { ...project("kd-business-platforms", "01", "Professional", "blue", l("KD Business Platforms", "វេទិកាអាជីវកម្ម KD"), l("Full-stack work across CRM, education, HR, branch-management, commercial, and ecosystem platforms.", "ការងារ Full-Stack លើវេទិកា CRM អប់រំ ធនធានមនុស្ស គ្រប់គ្រងសាខា ពាណិជ្ជកម្ម និងប្រព័ន្ធអេកូស៊ីស្តឹម។"), ["Next.js", "React.js", "Vue.js", "Node.js", "Java Spring Boot", "Laravel", "PostgreSQL", "MySQL", "Keycloak", "AWS"], undefined, l("Full-Stack Developer", "អ្នកអភិវឌ្ឍន៍ Full-Stack"), l("KD GLOBAL MANAGEMENT", "KD GLOBAL MANAGEMENT")), confidentialityNote: l("Professional work: visuals are illustrative; confidential systems, code, and data are not published.", "ការងារវិជ្ជាជីវៈ៖ រូបភាពគឺសម្រាប់បង្ហាញប៉ុណ្ណោះ មិនមានប្រព័ន្ធ កូដ ឬទិន្នន័យសម្ងាត់ត្រូវបានបោះពុម្ពផ្សាយទេ។") },
  { ...project("consultant-agreement-management", "02", "Professional", "purple", l("Service Agreement Management", "ការគ្រប់គ្រងកិច្ចព្រមព្រៀងសេវាកម្ម"), l("Web-based agreement management system developed and deployed during an internship at The NGO Forum on Cambodia.", "ប្រព័ន្ធគ្រប់គ្រងកិច្ចព្រមព្រៀងតាមវេប ដែលបានអភិវឌ្ឍ និងដាក់ឱ្យប្រើប្រាស់ក្នុងអំឡុងពេលហាត់ការនៅ The NGO Forum on Cambodia។"), ["Python", "Flask", "Django", "Bootstrap", "CSS", "jQuery", "Chart.js", "AWS EC2", "Linux (Ubuntu)"], undefined, l("Full-Stack Developer Intern", "អ្នកហាត់ការ Full-Stack Developer"), l("The NGO Forum on Cambodia", "The NGO Forum on Cambodia")), confidentialityNote: l("No internal agreements, code, customers, or sensitive records are published.", "មិនមានកិច្ចព្រមព្រៀងផ្ទៃក្នុង កូដ អតិថិជន ឬកំណត់ត្រាសម្ងាត់ត្រូវបានបោះពុម្ពផ្សាយទេ។") },
  project("restaurant-ordering-platform", "03", "Web Applications", "mint", l("Restaurant Ordering Platform", "វេទិកាបញ្ជាទិញអាហារ"), l("Restaurant ordering and POS platform for orders, payments, inventory, reporting, barcode support, and Telegram chatbot integration.", "វេទិកាបញ្ជាទិញអាហារ និង POS សម្រាប់ការបញ្ជាទិញ ការទូទាត់ ស្តុក របាយការណ៍ បារកូដ និងការភ្ជាប់ Telegram chatbot។"), ["PHP (MVC)", "MySQL", "HTML", "CSS", "SASS", "Bootstrap", "jQuery", "Chart.js", "AWS EC2"], l("Jul 14 – Aug 30, 2026", "14 កក្កដា – 30 សីហា 2026"), undefined, l("School Project", "គម្រោងសិក្សា")),
  project("leave-management-system", "04", "Web Applications", "blue", l("Leave Management System", "ប្រព័ន្ធគ្រប់គ្រងការឈប់សម្រាក"), l("Laravel-based system for staff attendance, leave, permissions, real-time visibility, and team coordination.", "ប្រព័ន្ធ Laravel សម្រាប់គ្រប់គ្រងវត្តមាន ការឈប់សម្រាក សិទ្ធិ ភាពមើលឃើញពេលវេលាពិត និងការសម្របសម្រួលក្រុម។"), ["Laravel", "PHP", "MySQL", "AWS EC2", "Linux (Ubuntu)"], l("Jul 14 – Aug 30, 2025", "14 កក្កដា – 30 សីហា 2025"), undefined, l("Virtual Company Two · The NGO Forum on Cambodia", "Virtual Company Two · The NGO Forum on Cambodia")),
  project("pos-system", "05", "Web Applications", "purple", l("POS System", "ប្រព័ន្ធ POS"), l("Point-of-sale system with inventory management, financial tracking, barcode scanning, and Telegram chatbot integration.", "ប្រព័ន្ធលក់ POS ដែលមានគ្រប់គ្រងស្តុក តាមដានហិរញ្ញវត្ថុ ស្កេនបារកូដ និងភ្ជាប់ Telegram chatbot។"), ["PHP (MVC)", "MySQL", "HTML", "CSS", "SASS", "Bootstrap", "jQuery", "Chart.js", "Git", "GitHub", "Jira", "AWS EC2"], l("Mar 10 – Apr 30, 2025", "10 មីនា – 30 មេសា 2025"), l("Scrum Master, Coder", "Scrum Master និងអ្នកសរសេរកូដ"), l("Virtual Company One", "Virtual Company One")),
  project("task-management-app", "06", "Web Applications", "blue", l("Task Management App", "កម្មវិធីគ្រប់គ្រងកិច្ចការ"), l("Task planning app for creating, organising, tracking status, and calendar integration.", "កម្មវិធីរៀបចំកិច្ចការសម្រាប់បង្កើត រៀបចំ តាមដានស្ថានភាព និងភ្ជាប់ប្រតិទិន។"), ["HTML", "CSS", "SASS", "Bootstrap", "JavaScript", "Chart.js", "Firebase", "localStorage", "Figma", "GitHub"], l("Jan 13 – Jan 25, 2025", "13 មករា – 25 មករា 2025"), l("Team Lead", "ប្រធានក្រុម"), l("School Project", "គម្រោងសិក្សា")),
  project("web-scraping-automation", "07", "Automation", "mint", l("Web Scraping Automation", "ស្វ័យប្រវត្តិកម្ម Web Scraping"), l("Python desktop tool with a user-friendly GUI to collect and organise website data for analysis.", "ឧបករណ៍ Desktop ដោយ Python មាន GUI ងាយប្រើ សម្រាប់ប្រមូល និងរៀបចំទិន្នន័យវេបសាយសម្រាប់វិភាគ។"), ["Python", "Requests", "BeautifulSoup", "Tkinter", "JSON", "Git", "GitHub"], l("Nov 18 – Nov 28, 2024", "18 វិច្ឆិកា – 28 វិច្ឆិកា 2024"), l("Team Lead", "ប្រធានក្រុម"), l("School Project", "គម្រោងសិក្សា")),
  project("music-band-website", "08", "Web Applications", "purple", l("Music Band Website", "វេបសាយក្រុមតន្ត្រី"), l("Responsive website to showcase band information, videos, and music for audiences.", "វេបសាយឆ្លើយតបសម្រាប់បង្ហាញព័ត៌មានក្រុមតន្ត្រី វីដេអូ និងតន្ត្រីសម្រាប់ទស្សនិកជន។"), ["HTML", "CSS", "SASS", "Figma", "GitHub"], l("Oct 21 – Nov 5, 2024", "21 តុលា – 5 វិច្ឆិកា 2024"), l("Team Lead", "ប្រធានក្រុម"), l("School Project", "គម្រោងសិក្សា")),
  {
    ...project("pnc-team-startup-portfolio", "09", "Web Applications", "blue", l("PNC Team Startup Portfolio", "ផលប័ត្រក្រុម PNC Team Startup"), l("Public portfolio for a seven-member PNC student technology team, presenting individual profiles, core expertise, project case studies and a shared delivery approach.", "ផលប័ត្រសាធារណៈសម្រាប់ក្រុមបច្ចេកវិទ្យានិស្សិត PNC ដែលមានសមាជិក ៧ នាក់ បង្ហាញប្រវត្តិសមាជិក ជំនាញស្នូល គម្រោង និងវិធីសាស្ត្រធ្វើការរួមគ្នា។"), ["Next.js", "AWS", "Hostinger", "Domain Management"], l("2026", "២០២៦"), l("Full-Stack Developer · Team Contributor", "អ្នកអភិវឌ្ឍន៍ Full-Stack · សមាជិកក្រុម"), l("PNC Student Technology Team", "ក្រុមបច្ចេកវិទ្យានិស្សិត PNC")),
    challenge: l("The team needed one credible public space to tell a shared story while giving every member’s distinct skills, experience and project work equal visibility.", "ក្រុមត្រូវការកន្លែងសាធារណៈដែលអាចបង្ហាញរឿងរ៉ាវរួមគ្នា ខណៈដែលធ្វើឱ្យជំនាញ បទពិសោធន៍ និងគម្រោងរបស់សមាជិកម្នាក់ៗមើលឃើញបានស្មើគ្នា។"),
    solution: l("Built a responsive Next.js team portfolio that connects member profiles, expertise areas, case studies and a clear delivery process, then deployed it with AWS, Hostinger and a custom domain.", "បានបង្កើតផលប័ត្រក្រុមឆ្លើយតបដោយ Next.js ដែលភ្ជាប់ប្រវត្តិសមាជិក ផ្នែកជំនាញ គម្រោង និងដំណើរការធ្វើការច្បាស់លាស់ ហើយដាក់ឱ្យប្រើជាមួយ AWS, Hostinger និងដូមេនផ្ទាល់ខ្លួន។"),
    features: {
      en: ["Seven individual team-member profiles", "Team expertise across development, QA, planning, data and technical operations", "Project case studies and practical delivery process", "Live custom-domain deployment"],
      km: ["ប្រវត្តិសមាជិកក្រុមចំនួន ៧ នាក់", "ជំនាញក្រុមលើការអភិវឌ្ឍ QA ការរៀបចំផែនការ ទិន្នន័យ និងប្រតិបត្តិការបច្ចេកទេស", "គម្រោង និងដំណើរការអនុវត្តជាក់ស្តែង", "ដាក់ឱ្យប្រើផ្ទាល់ជាមួយដូមេនផ្ទាល់ខ្លួន"],
    },
    responsibilities: {
      en: ["Built the public-facing team portfolio experience", "Organized team profiles, expertise and project content", "Contributed to deployment and domain-ready delivery"],
      km: ["បង្កើតបទពិសោធន៍ផលប័ត្រក្រុមសម្រាប់សាធារណៈ", "រៀបចំមាតិកាប្រវត្តិសមាជិក ជំនាញ និងគម្រោង", "រួមចំណែកក្នុងការដាក់ឱ្យប្រើ និងរៀបចំដូមេន"],
    },
    liveUrl: "https://pncteamstartup.site/",
  },
];

export const experiences: Experience[] = [
  {
    role: l("Full-Stack Developer", "អ្នកអភិវឌ្ឍន៍ Full-Stack"), organization: "KD GLOBAL MANAGEMENT",
    period: l("Current role", "តួនាទីបច្ចុប្បន្ន"),
    description: l("Designing, integrating and maintaining scalable web applications and enterprise business systems.", "រចនា ភ្ជាប់ និងថែទាំកម្មវិធីវេប និងប្រព័ន្ធអាជីវកម្មសហគ្រាសដែលអាចពង្រីកបាន។"),
    points: {
      en: [
        "Develop and maintain PethHub, HR Peth, KD Branch Management System, KD Academy, Custom CRM and KD Commercial Engine.",
        "Connect frontend applications, REST APIs, database architectures, workflows, dashboards and role-based access control.",
        "Integrate enterprise applications through the KD Ecosystem Portal with Keycloak, SSO, OAuth 2.0 and OpenID Connect.",
        "Collaborate on architecture, API integration, performance, security, testing and deployment."
      ],
      km: [
        "អភិវឌ្ឍ និងថែទាំ PethHub, HR Peth, KD Branch Management System, KD Academy, Custom CRM និង KD Commercial Engine។",
        "ភ្ជាប់ Frontend, REST APIs, រចនាសម្ព័ន្ធមូលដ្ឋានទិន្នន័យ លំហូរការងារ ផ្ទាំងរបាយការណ៍ និងសិទ្ធិតាមតួនាទី។",
        "ភ្ជាប់កម្មវិធីសហគ្រាសតាម KD Ecosystem Portal ជាមួយ Keycloak, SSO, OAuth 2.0 និង OpenID Connect។",
        "សហការលើស្ថាបត្យកម្មប្រព័ន្ធ ការភ្ជាប់ API ប្រសិទ្ធភាព សុវត្ថិភាព ការធ្វើតេស្ត និងការដាក់ប្រើ។"
      ]
    },
    technologies: ["Vue.js", "React.js", "TypeScript", "Material UI", "Java Spring Boot", "Node.js", "Laravel", "PHP", "REST APIs", "PostgreSQL", "MySQL", "Keycloak", "SSO", "OAuth 2.0", "OpenID Connect (OIDC)", "RBAC", "Git", "Linux (Ubuntu)", "Nginx", "AWS", "Cloudflare"]
  },
  {
    role: l("Full-Stack Developer Intern", "អ្នកហាត់ការ Full-Stack Developer"), organization: "The NGO Forum on Cambodia",
    period: l("Internship", "ហាត់ការ"),
    description: l("Designed, developed and deployed a Service Agreement Management System for consultant workflows.", "រចនា អភិវឌ្ឍ និងដាក់ឱ្យប្រើប្រព័ន្ធគ្រប់គ្រងកិច្ចព្រមព្រៀងសេវាកម្មសម្រាប់អ្នកប្រឹក្សា។"),
    points: {
      en: [
        "Digitized agreement creation, management, tracking and document processing to reduce manual work.",
        "Built responsive interfaces and backend functionality with secure data management.",
        "Deployed on AWS EC2 with Ubuntu Linux, supporting data integrity and system reliability."
      ],
      km: [
        "ធ្វើឌីជីថលលើការបង្កើត គ្រប់គ្រង តាមដានកិច្ចព្រមព្រៀង និងឯកសារ ដើម្បីកាត់បន្ថយការងារដោយដៃ។",
        "បង្កើតចំណុចប្រទាក់ឆ្លើយតប និងមុខងារ Backend ជាមួយការគ្រប់គ្រងទិន្នន័យមានសុវត្ថិភាព។",
        "ដាក់ឱ្យប្រើលើ AWS EC2 ជាមួយ Ubuntu Linux ដើម្បីគាំទ្រភាពត្រឹមត្រូវនៃទិន្នន័យ និងភាពជឿទុកចិត្តនៃប្រព័ន្ធ។"
      ]
    },
    technologies: ["Python", "Flask", "Django", "Bootstrap", "HTML", "CSS", "JavaScript", "jQuery", "Chart.js", "Git", "GitHub", "Jira", "Figma", "AWS EC2", "Linux (Ubuntu)"]
  },
];
export const education: Education[] = [{ credential: l("Bachelor's Degree · Software Engineering", "បរិញ្ញាបត្រ · វិស្វកម្មសូហ្វវែរ"), institution: "BELTEI International University | BIU", period: l("2026–Present · 3rd Year", "២០២៦–បច្ចុប្បន្ន · ឆ្នាំទី៣") }, { credential: l("Associate Degree · Web Programming", "បរិញ្ញាបត្ររង · ការសរសេរកម្មវិធីវេប"), institution: "Passerelles numériques Cambodia | PNC", period: l("2024–2026 · Graduated", "២០២៤–២០២៦ · បានបញ្ចប់ការសិក្សា") }, { credential: l("Baccalaureate (Bac II) · High School Diploma", "បាក់ឌុប (Bac II) · សញ្ញាបត្រមធ្យមសិក្សាទុតិយភូមិ"), institution: "Pouk General and Technical High School", period: l("2020–2023", "២០២០–២០២៣") }];
export const languages = [{ language: l("Khmer", "ភាសាខ្មែរ"), level: l("Mother tongue", "ភាសាកំណើត") }, { language: l("English", "ភាសាអង់គ្លេស"), level: l("Intermediate", "មធ្យម") }];
export const workshops = [l("Project Management", "ការគ្រប់គ្រងគម្រោង"), l("Data Analytics", "វិភាគទិន្នន័យ"), l("Product Ownership", "ភាពជាម្ចាស់ផលិតផល"), l("UX/UI Design", "រចនា UX/UI"), l("Agile collaboration", "ការសហការតាម Agile")];
export const values = [{ index: "01", title: l("Full-Stack Thinking", "ការគិតបែប Full-Stack"), description: l("Connecting interfaces, APIs and data.", "ភ្ជាប់ចំណុចប្រទាក់ APIs និងទិន្នន័យ។") }, { index: "02", title: l("Team Collaboration", "ការសហការក្នុងក្រុម"), description: l("Team lead and Scrum Master experience.", "បទពិសោធន៍ជាប្រធានក្រុម និង Scrum Master។") }, { index: "03", title: l("Practical Delivery", "ការអនុវត្តជាក់ស្តែង"), description: l("Taking ideas from code to deployment.", "នាំគំនិតពីការសរសេរកូដដល់ការដាក់ឱ្យប្រើប្រាស់។") }];
