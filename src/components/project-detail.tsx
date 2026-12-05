"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Github, LockKeyhole } from "lucide-react";
import { SkillBadge } from "./skill-badge";
import { ProjectVisual } from "./project-visual";
import { useLanguage } from "./language-provider";
import { text, ui, type Project } from "@/data/portfolio";
import { projectHref, sectionHref } from "@/lib/routes";
import styles from "./projects.module.css";

export function ProjectDetail({ project, nextProject }: { project: Project; nextProject: Project; index: number }) {
  const { language } = useLanguage();
  const t = (value: { en: string; km: string }) => text(value, language);
  const category = ui(language, project.category, project.category === "Professional" ? "វិជ្ជាជីវៈ" : project.category === "Web Applications" ? "កម្មវិធីវេប" : "ស្វ័យប្រវត្តិកម្ម");
  const links = [["overview", "Overview", "ទិដ្ឋភាពទូទៅ"], ["features", "Features", "មុខងារ"], ["contribution", "My contribution", "ការរួមចំណែក"], ["technology", "Technology", "បច្ចេកវិទ្យា"]];

  return <main id="main-content" className={styles.detailPage}><article className="container">
    <div className={styles.breadcrumb}><Link href={sectionHref("projects", language)}><ArrowLeft size={16} aria-hidden="true" />{ui(language, "All projects", "គម្រោងទាំងអស់")}</Link><span>{ui(language, "PROJECT", "គម្រោង")} {project.number}</span></div>
    <header className={styles.detailHero}>
      <div><span className={styles.kicker}>{category}</span><h1>{t(project.title)}<span>.</span></h1><p>{t(project.description)}</p>
        {(project.liveUrl || project.repoUrl) && <div className={styles.heroActions}>{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">{ui(language, "Visit live project", "មើលគម្រោងផ្ទាល់")}<ArrowUpRight size={16} aria-hidden="true" /></a>}{project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noopener noreferrer"><Github size={16} aria-hidden="true" />{ui(language, "View repository", "មើលឃ្លាំងកូដ")}</a>}</div>}
      </div>
      <dl className={styles.facts}>
        <div><dt>{ui(language, "Project context", "បរិបទគម្រោង")}</dt><dd>{project.context ? t(project.context) : ui(language, "Personal / school project", "គម្រោងផ្ទាល់ខ្លួន / សិក្សា")}</dd></div>
        <div><dt>{ui(language, "My role", "តួនាទីរបស់ខ្ញុំ")}</dt><dd>{project.role ? t(project.role) : ui(language, "Developer", "អ្នកអភិវឌ្ឍន៍")}</dd></div>
        {project.period && <div><dt>{ui(language, "Period", "រយៈពេល")}</dt><dd>{t(project.period)}</dd></div>}
        <div><dt>{ui(language, "Technology stack", "បច្ចេកវិទ្យាប្រើប្រាស់")}</dt><dd><a href="#technology">{project.technologies.length} {ui(language, "technologies", "បច្ចេកវិទ្យា")}<ArrowUpRight size={14} aria-hidden="true" /></a></dd></div>
      </dl>
    </header>
    <nav className={styles.sectionNav} aria-label={ui(language, "Project sections", "ផ្នែកគម្រោង")}>{links.map(([id, en, km], index) => <a key={id} href={`#${id}`}><span>0{index + 1}</span>{ui(language, en, km)}</a>)}</nav>
    <div className={styles.detailLayout}>
      <div className={styles.story}>
        <section id="overview" className={styles.storySection} aria-labelledby="overview-title"><div className={styles.sectionHeading}><span className={styles.kicker}>{ui(language, "01 / OVERVIEW", "០១ / ទិដ្ឋភាពទូទៅ")}</span><h2 id="overview-title">{ui(language, "The problem. The approach.", "បញ្ហា និងវិធីសាស្ត្រ។")}</h2></div><div className={styles.overviewText}><div><h3>{ui(language, "The challenge", "បញ្ហាប្រឈម")}</h3><p>{t(project.challenge)}</p></div><div><h3>{ui(language, "How I approached it", "វិធីសាស្ត្ររបស់ខ្ញុំ")}</h3><p>{t(project.solution)}</p></div></div><ProjectVisual project={project} language={language} detail />
          {project.confidentialityNote && <p className={styles.confidential}><LockKeyhole size={14} aria-hidden="true" />{t(project.confidentialityNote)}</p>}
        </section>
        <section id="features" className={styles.storySection} aria-labelledby="features-title"><div className={styles.sectionHeading}><span className={styles.kicker}>{ui(language, "02 / CORE FEATURES", "០២ / មុខងារសំខាន់ៗ")}</span><h2 id="features-title">{ui(language, "What it brings together", "មុខងារដែលភ្ជាប់គ្នា")}</h2></div><ol className={styles.features}>{project.features[language].map((feature, index) => <li key={feature}><span>{String(index + 1).padStart(2, "0")}</span><h3>{feature}</h3></li>)}</ol></section>
        <section id="contribution" className={styles.storySection} aria-labelledby="contribution-title"><div className={styles.sectionHeading}><span className={styles.kicker}>{ui(language, "03 / MY CONTRIBUTION", "០៣ / ការរួមចំណែក")}</span><h2 id="contribution-title">{ui(language, "Where I contributed", "ការងារដែលខ្ញុំបានរួមចំណែក")}</h2></div><ul className={styles.contributions}>{project.responsibilities[language].map(item => <li key={item}><span><Check size={15} aria-hidden="true" /></span><p>{item}</p></li>)}</ul></section>
      </div>
      <aside id="technology" className={styles.stackAside} aria-labelledby="technology-title"><span className={styles.kicker}>{ui(language, "04 / TECHNOLOGY", "០៤ / បច្ចេកវិទ្យា")}</span><h2 id="technology-title">{ui(language, "Built with", "បង្កើតដោយប្រើ")}</h2><p>{ui(language, "The tools behind this project.", "ឧបករណ៍ដែលប្រើក្នុងគម្រោងនេះ។")}</p><ul className={styles.stackList}>{project.technologies.map(tech => <li key={tech}><SkillBadge name={tech} /><span>{tech}</span></li>)}</ul>
        <div className={styles.resources}><h3>{ui(language, "Explore further", "ស្វែងយល់បន្ថែម")}</h3>{project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noopener noreferrer"><Github size={15} aria-hidden="true" />{ui(language, "Source code", "កូដប្រភព")}<ArrowUpRight size={15} aria-hidden="true" /></a>}{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">{ui(language, "Live website", "វេបសាយផ្ទាល់")}<ArrowUpRight size={15} aria-hidden="true" /></a>}{!project.repoUrl && !project.liveUrl && <p>{ui(language, "This project is documented here; a public demo or repository is not available.", "គម្រោងនេះត្រូវបានបង្ហាញនៅទីនេះ។ មិនមាន Demo ឬឃ្លាំងកូដសាធារណៈទេ។")}</p>}<Link href={sectionHref("contact", language)}>{ui(language, "Discuss a similar project", "ពិភាក្សាគម្រោងស្រដៀងគ្នា")}<ArrowUpRight size={15} aria-hidden="true" /></Link></div>
      </aside>
    </div>
    <footer className={styles.nextFooter}><Link href={sectionHref("projects", language)} className={styles.allProjects}><ArrowLeft size={15} aria-hidden="true" />{ui(language, "Back to all projects", "ត្រឡប់ទៅគម្រោងទាំងអស់")}</Link><Link href={projectHref(nextProject.slug, language)} className={styles.nextProject}><div><span className={styles.kicker}>{ui(language, "NEXT PROJECT", "គម្រោងបន្ទាប់")} / {nextProject.number}</span><h2>{t(nextProject.title)}</h2><p>{t(nextProject.description)}</p></div><span className={styles.nextArrow}><ArrowRight size={23} aria-hidden="true" /></span></Link></footer>
  </article></main>;
}
