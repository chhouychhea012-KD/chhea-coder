import { Building2, CalendarDays, ChartNoAxesCombined, ClipboardCheck, Database, FileCheck2, FileText, Globe2, GraduationCap, KeyRound, Layers2, ListTodo, Music2, Package, ScanBarcode, ShoppingCart, Users, Utensils, Video, Workflow, type LucideIcon } from "lucide-react";
import type { Language } from "./language-provider";
import { ui, type Project } from "@/data/portfolio";
import styles from "./projects.module.css";

type Node = [LucideIcon, string, string];
type Visual = { icon: LucideIcon; title: [string, string]; nodes: [Node, Node, Node] };
const visuals: Record<string, Visual> = {
  "kd-business-platforms": { icon: Building2, title: ["Connected business systems", "ប្រព័ន្ធអាជីវកម្មភ្ជាប់គ្នា"], nodes: [[Layers2, "Applications", "កម្មវិធី"], [Database, "Shared workflows", "លំហូរការងារ"], [KeyRound, "Identity & access", "អត្តសញ្ញាណ និងសិទ្ធិ"]] },
  "consultant-agreement-management": { icon: FileCheck2, title: ["From agreements to organized work", "ពីកិច្ចព្រមព្រៀងទៅការងាររៀបរយ"], nodes: [[FileText, "Agreements", "កិច្ចព្រមព្រៀង"], [Workflow, "Tracking", "ការតាមដាន"], [FileCheck2, "Documents", "ឯកសារ"]] },
  "restaurant-ordering-platform": { icon: Utensils, title: ["One view of restaurant operations", "ទិដ្ឋភាពប្រតិបត្តិការភោជនីយដ្ឋាន"], nodes: [[Utensils, "Orders", "ការបញ្ជាទិញ"], [ShoppingCart, "Payments", "ការទូទាត់"], [Package, "Inventory", "ស្តុក"]] },
  "leave-management-system": { icon: CalendarDays, title: ["Clearer staff coordination", "សម្របសម្រួលបុគ្គលិកឱ្យច្បាស់លាស់"], nodes: [[Users, "Attendance", "វត្តមាន"], [CalendarDays, "Leave", "ការឈប់សម្រាក"], [ClipboardCheck, "Permissions", "សិទ្ធិ"]] },
  "pos-system": { icon: ShoppingCart, title: ["Sales connected to stock", "ការលក់ភ្ជាប់ជាមួយស្តុក"], nodes: [[ScanBarcode, "Barcode", "បារកូដ"], [ShoppingCart, "Point of sale", "ការលក់"], [ChartNoAxesCombined, "Reporting", "របាយការណ៍"]] },
  "task-management-app": { icon: ListTodo, title: ["A clearer plan for every task", "ផែនការច្បាស់លាស់សម្រាប់កិច្ចការ"], nodes: [[ListTodo, "Tasks", "កិច្ចការ"], [ClipboardCheck, "Status", "ស្ថានភាព"], [CalendarDays, "Calendar", "ប្រតិទិន"]] },
  "web-scraping-automation": { icon: Workflow, title: ["From websites to structured data", "ពីវេបសាយទៅទិន្នន័យមានរចនាសម្ព័ន្ធ"], nodes: [[Globe2, "Collect", "ប្រមូល"], [Workflow, "Organize", "រៀបចំ"], [Database, "Analyze", "វិភាគ"]] },
  "music-band-website": { icon: Music2, title: ["A digital stage for the band", "ឆាកឌីជីថលសម្រាប់ក្រុមតន្ត្រី"], nodes: [[Users, "The band", "ក្រុមតន្ត្រី"], [Music2, "Music", "តន្ត្រី"], [Video, "Videos", "វីដេអូ"]] },
  "pnc-team-startup-portfolio": { icon: GraduationCap, title: ["Seven people. One shared story.", "សមាជិក ៧ នាក់។ រឿងរ៉ាវរួមគ្នា។"], nodes: [[Users, "People", "សមាជិក"], [Layers2, "Expertise", "ជំនាញ"], [Globe2, "Projects", "គម្រោង"]] },
};

export function ProjectVisual({ project, language, detail = false }: { project: Project; language: Language; detail?: boolean }) {
  const visual = visuals[project.slug];
  if (!visual) return null;
  const Icon = visual.icon;
  return <div className={`${styles.visual} ${detail ? styles.visualDetail : ""}`} data-accent={project.accent}>
    <div className={styles.visualTop}><span>{ui(language, "PROJECT", "គម្រោង")} / {project.number}</span><span>{ui(language, "Concept overview", "ទិដ្ឋភាពគំនិត")}</span></div>
    <div className={styles.visualRoot}><span><Icon size={26} strokeWidth={1.5} aria-hidden="true" /></span><p>{ui(language, ...visual.title)}</p></div>
    <div className={styles.visualNodes}>{visual.nodes.map(([NodeIcon, en, km]) => <div key={en}><span><NodeIcon size={20} strokeWidth={1.6} aria-hidden="true" /></span><p>{ui(language, en, km)}</p></div>)}</div>
  </div>;
}
