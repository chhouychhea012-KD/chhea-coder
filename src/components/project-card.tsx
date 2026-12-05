"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SkillBadge } from "./skill-badge";
import { ProjectVisual } from "./project-visual";
import { text, ui, type Project } from "@/data/portfolio";
import { useLanguage } from "./language-provider";
import { projectHref } from "@/lib/routes";
import styles from "./projects.module.css";

export function ProjectCard({ project, large = false }: { project: Project; large?: boolean }) {
  const { language } = useLanguage();
  const category = ui(language, project.category, project.category === "Professional" ? "វិជ្ជាជីវៈ" : project.category === "Web Applications" ? "កម្មវិធីវេប" : "ស្វ័យប្រវត្តិកម្ម");
  return <Link href={projectHref(project.slug, language)} className={`${styles.card} ${large ? styles.featured : ""}`} aria-label={`${ui(language, "View project", "មើលគម្រោង")}: ${text(project.title, language)}`}>
    <div className={styles.cardVisual} aria-hidden="true"><ProjectVisual project={project} language={language} /></div>
    <div className={styles.cardBody}>
      <div className={styles.cardMeta}><span>{category}</span>{large && <span>{ui(language, "Selected work", "គម្រោងជ្រើសរើស")}</span>}</div>
      <h3>{text(project.title, language)}</h3>
      <p className={styles.cardDescription}>{text(project.description, language)}</p>
      {project.role && <p className={styles.cardRole}>{text(project.role, language)}</p>}
      <div className={styles.cardStack}>{project.technologies.slice(0, 3).map(tech => <span key={tech}><SkillBadge name={tech} />{tech}</span>)}{project.technologies.length > 3 && <span className={styles.more}>+{project.technologies.length - 3}</span>}</div>
      <div className={styles.cardFooter}><span>{ui(language, "Explore project", "ស្វែងយល់ពីគម្រោង")}</span><ArrowUpRight size={18} aria-hidden="true" /></div>
    </div>
  </Link>;
}
