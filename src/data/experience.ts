import type { LocalizedText } from "./portfolio";

const l = (en: string, km: string): LocalizedText => ({ en, km });

export interface JourneyEntry {
  id: string;
  title: LocalizedText;
  organization: string;
  period: LocalizedText;
  description: LocalizedText;
  points?: LocalizedText[];
  technologies?: string[];
  projectSlug?: string;
  activities?: boolean;
}

export const schoolExperience: JourneyEntry[] = [
  {
    id: "restaurant", title: l("Restaurant Ordering Platform", "វេទិកាបញ្ជាទិញអាហារ"),
    organization: "School project", period: l("14 Jul – 30 Aug 2026", "១៤ កក្កដា – ៣០ សីហា ២០២៦"),
    description: l("Built an ordering and POS platform for daily restaurant operations.", "បង្កើតវេទិកាបញ្ជាទិញ និង POS សម្រាប់ប្រតិបត្តិការភោជនីយដ្ឋានប្រចាំថ្ងៃ។"),
    points: [l("Orders, payments, inventory, financial reports and dashboard analytics.", "ការបញ្ជាទិញ ការទូទាត់ ស្តុក របាយការណ៍ហិរញ្ញវត្ថុ និងផ្ទាំងវិភាគ។"), l("Barcode support and Telegram chatbot integration.", "គាំទ្របារកូដ និងការភ្ជាប់ Telegram chatbot។")],
    projectSlug: "restaurant-ordering-platform",
  },
  {
    id: "leave", title: l("Leave Management System", "ប្រព័ន្ធគ្រប់គ្រងការឈប់សម្រាក"),
    organization: "Virtual Company Two · The NGO Forum on Cambodia", period: l("14 Jul – 30 Aug 2025", "១៤ កក្កដា – ៣០ សីហា ២០២៥"),
    description: l("Developed a Laravel system for staff attendance, leave and permissions, with real-time visibility for the team.", "អភិវឌ្ឍប្រព័ន្ធ Laravel សម្រាប់វត្តមាន ការឈប់សម្រាក និងសិទ្ធិបុគ្គលិក ដោយអាចតាមដានបានភ្លាមៗសម្រាប់ក្រុម។"),
    points: [l("Deployed on AWS EC2 with Ubuntu Linux.", "ដាក់ឱ្យប្រើលើ AWS EC2 ជាមួយ Ubuntu Linux។")],
    technologies: ["Laravel", "AWS EC2", "Linux (Ubuntu)"], projectSlug: "leave-management-system",
  },
  {
    id: "pos", title: l("POS System · Scrum Master & Developer", "ប្រព័ន្ធ POS · Scrum Master និងអ្នកអភិវឌ្ឍន៍"),
    organization: "Virtual Company One", period: l("10 Mar – 30 Apr 2025", "១០ មីនា – ៣០ មេសា ២០២៥"),
    description: l("Helped lead the team and built a POS system covering inventory, financial tracking, barcodes and Telegram integration.", "រួមដឹកនាំក្រុម និងបង្កើតប្រព័ន្ធ POS ដែលគ្របដណ្តប់ស្តុក ហិរញ្ញវត្ថុ បារកូដ និងការភ្ជាប់ Telegram។"),
    technologies: ["PHP (MVC)", "MySQL", "HTML", "CSS", "SASS", "Bootstrap", "jQuery", "Chart.js", "Composer", "Git", "GitHub", "Jira", "AWS EC2", "Linux (Ubuntu)"],
    projectSlug: "pos-system",
  },
];

export const mentorshipExperience: JourneyEntry[] = [
  {
    id: "junior-mentor", title: l("Mentor & Instructor", "អ្នកណែនាំ និងបង្រៀន"),
    organization: "PNC · Generation 2027", period: l("9 September – present", "៩ កញ្ញា – បច្ចុប្បន្ន"),
    description: l("Supporting junior students with practical teaching and knowledge from real development work.", "គាំទ្រនិស្សិតជំនាន់ក្រោយតាមរយៈការបង្រៀនអនុវត្ត និងចំណេះដឹងពីការងារអភិវឌ្ឍន៍ពិត។"),
    points: [l("Sharing professional experience to connect classroom learning with real projects.", "ចែករំលែកបទពិសោធន៍វិជ្ជាជីវៈ ដើម្បីភ្ជាប់ការសិក្សាក្នុងថ្នាក់ជាមួយគម្រោងជាក់ស្តែង។")],
    activities: true,
  },
  {
    id: "backend-workshop", title: l("Guest Speaker · Backend Workshop", "វាគ្មិន · សិក្ខាសាលា Backend"),
    organization: "PNC · Generation 2027", period: l("25 October 2026", "២៥ តុលា ២០២៦"),
    description: l("Introduced how backend services, APIs, frontend interfaces and databases connect in a complete application.", "ណែនាំពីរបៀបដែលសេវា Backend, APIs, Frontend និងមូលដ្ឋានទិន្នន័យភ្ជាប់គ្នាក្នុងកម្មវិធីពេញលេញ។"),
    points: [l("Shared lessons on requirements, business logic, data protection, teamwork and delivery.", "ចែករំលែកមេរៀនអំពីតម្រូវការ តក្កវិជ្ជាអាជីវកម្ម ការពារទិន្នន័យ ការងារជាក្រុម និងការប្រគល់គម្រោង។")],
    activities: true,
  },
  {
    id: "vc1-mentor", title: l("Volunteer Mentor · VC1", "អ្នកណែនាំស្ម័គ្រចិត្ត · VC1"),
    organization: "Passerelles numériques Cambodia", period: l("Volunteer mentorship", "ការណែនាំស្ម័គ្រចិត្ត"),
    description: l("Guided junior students through planning, building and completing their VC1 project.", "ណែនាំនិស្សិតជំនាន់ក្រោយក្នុងការរៀបចំ បង្កើត និងបញ្ចប់គម្រោង VC1។"),
    points: [l("Supported requirements, teamwork, practical decisions and problem-solving through delivery and review.", "គាំទ្រការយល់តម្រូវការ ការងារជាក្រុម ការសម្រេចចិត្ត និងការដោះស្រាយបញ្ហា រហូតដល់ការប្រគល់ និងត្រួតពិនិត្យគម្រោង។")],
    activities: true,
  },
];

export const companyVisits = [
  { name: "PLANEC CO., LTD.", logo: "/images/organizations/planec.png" },
  { name: "Manulife Global", logo: "/images/organizations/manulife.png" },
  { name: "Cambodian Public Bank", logo: "/images/organizations/cambodian-public-bank.png" },
  { name: "NeocomISP Limited (NTC)", logo: "/images/organizations/ntc.png" },
  { name: "Amret Microfinance Institution", logo: "/images/organizations/amret.png" },
];
