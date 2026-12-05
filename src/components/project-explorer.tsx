"use client";
import { useId, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { projects, ui } from "@/data/portfolio";
import { useLanguage } from "./language-provider";
import { ProjectCard } from "./project-card";
import styles from "./projects.module.css";

const categories = ["All", ...Array.from(new Set(projects.map(project => project.category)))];
const categoryLabel = (category: string, language: "en" | "km") => {
  const labels: Record<string, string> = { All: "ទាំងអស់", Professional: "វិជ្ជាជីវៈ", "Web Applications": "កម្មវិធីវេប", Automation: "ស្វ័យប្រវត្តិកម្ម" };
  return language === "en" ? category : labels[category] ?? category;
};
const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().trim();

export function ProjectExplorer() {
  const { language } = useLanguage();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const id = useId();
  const filtered = useMemo(() => projects.filter(project => {
    const content = normalize([project.title.en, project.title.km, project.description.en, project.description.km, categoryLabel(project.category, language), project.category, project.role?.en, project.role?.km, project.context?.en, project.context?.km, ...project.technologies].join(" "));
    return (category === "All" || project.category === category) && normalize(query).split(/\s+/).every(word => content.includes(word));
  }), [category, language, query]);
  const active = category !== "All" || Boolean(query);
  const reset = () => { setCategory("All"); setQuery(""); };
  return <div className={styles.explorer}>
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label={ui(language, "Project category filters", "តម្រងប្រភេទគម្រោង")}>
        {categories.map(item => <button type="button" key={item} aria-pressed={category === item} aria-controls={id} onClick={() => setCategory(item)}>{categoryLabel(item, language)}<span>{item === "All" ? projects.length : projects.filter(project => project.category === item).length}</span></button>)}
      </div>
      <div className={styles.search}><Search size={16} aria-hidden="true" /><label className="sr-only" htmlFor={id + "-search"}>{ui(language, "Search projects", "ស្វែងរកគម្រោង")}</label><input id={id + "-search"} type="search" placeholder={ui(language, "Project, technology, or role…", "គម្រោង បច្ចេកវិទ្យា ឬតួនាទី…")} value={query} onChange={event => setQuery(event.target.value)} />{query && <button type="button" onClick={() => setQuery("")} aria-label={ui(language, "Clear search", "សម្អាតការស្វែងរក")}><X size={15} aria-hidden="true" /></button>}</div>
    </div>
    <div className={styles.results}><p role="status">{ui(language, `${filtered.length} of ${projects.length} projects`, `${filtered.length} ក្នុងចំណោម ${projects.length} គម្រោង`)}</p>{active ? <button type="button" onClick={reset}>{ui(language, "Reset filters", "កំណត់តម្រងឡើងវិញ")}<X size={13} aria-hidden="true" /></button> : <span>{ui(language, "From professional work to hands-on learning", "ពីការងារវិជ្ជាជីវៈទៅការរៀនតាមការអនុវត្ត")}</span>}</div>
    <div id={id}>{filtered.length ? <div className={styles.grid}>{filtered.map((project, index) => <ProjectCard key={project.slug} project={project} large={index === 0 && !active} />)}</div> : <div className={styles.empty}><Search size={28} aria-hidden="true" /><h3>{ui(language, "No matching projects", "រកមិនឃើញគម្រោងដែលត្រូវគ្នាទេ")}</h3><p>{ui(language, "Try a technology such as Python, a role, or another category.", "សាកល្បងបច្ចេកវិទ្យាដូចជា Python តួនាទី ឬប្រភេទផ្សេង។")}</p><button type="button" onClick={reset}>{ui(language, "Show all projects", "បង្ហាញគម្រោងទាំងអស់")}</button></div>}</div>
  </div>;
}
