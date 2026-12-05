"use client";

import { useId, useState, type CSSProperties } from "react";
import { ChartNoAxesCombined, Cloud, Code2, Database, Layers3, ServerCog, Workflow } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { SkillBadge } from "@/components/skill-badge";
import { SkillRatings } from "@/components/skill-ratings";
import { skillGroups, text, ui, type SkillCategory } from "@/data/portfolio";
import styles from "./skills-overview.module.css";

type SkillFilter = "all" | "fullstack" | "ratings" | SkillCategory;
const filters: { value: SkillFilter; en: string; km: string }[] = [
  { value: "all", en: "All", km: "ទាំងអស់" },
  { value: "fullstack", en: "Full stack", km: "Full stack" },
  { value: "frontend", en: "Frontend", km: "ផ្នែកខាងមុខ" },
  { value: "backend", en: "Backend", km: "ផ្នែកខាងក្រោយ" },
  { value: "database", en: "Databases", km: "មូលដ្ឋានទិន្នន័យ" },
  { value: "devops", en: "DevOps", km: "DevOps" },
  { value: "tools", en: "Tools", km: "ឧបករណ៍" },
  { value: "ratings", en: "Skill ratings", km: "កម្រិតជំនាញ" },
];
const groupIcons = [Code2, ServerCog, Database, Workflow];
const groupCategories: SkillCategory[] = ["frontend", "backend", "database", "tools"];

export function SkillsOverview({ language }: { language: Language }) {
  const [active, setActive] = useState<SkillFilter>("all");
  const id = useId();
  const visibleGroups = skillGroups.map((group, index) => ({
    ...group,
    title: index === 2 && active === "database"
      ? { en: "Databases", km: "មូលដ្ឋានទិន្នន័យ" }
      : index === 2 && active === "devops" ? { en: "DevOps", km: "DevOps" } : group.title,
    description: index === 2 && active === "database"
      ? { en: "Data storage and managed services", km: "ការផ្ទុកទិន្នន័យ និងសេវាគ្រប់គ្រង" }
      : index === 2 && active === "devops"
        ? { en: "Cloud infrastructure and deployment", km: "ហេដ្ឋារចនាសម្ព័ន្ធ Cloud និងការដាក់ឱ្យប្រើប្រាស់" }
        : group.description,
    Icon: index === 2 && active === "devops" ? Cloud : groupIcons[index] ?? Code2,
    branches: (group.branches ?? []).filter(branch => {
      const category = branch.category ?? groupCategories[index];
      return active === "all" || (active === "fullstack" ? category !== "tools" : category === active);
    }),
  })).filter(group => group.branches.length > 0);
  const count = visibleGroups.reduce((total, group) => total + group.branches.reduce((sum, branch) => sum + branch.items.length, 0), 0);

  return (
    <div className={styles.overview}>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label={ui(language, "Filter technologies by category", "តម្រងបច្ចេកវិទ្យាតាមប្រភេទ")}>
          {filters.map(filter => (
            <button key={filter.value} type="button" className={styles.filter} aria-pressed={active === filter.value} aria-controls={id + "-results"} onClick={() => setActive(filter.value)}>
              {filter.value === "fullstack" && <Layers3 size={15} aria-hidden="true" />}
              {filter.value === "ratings" && <ChartNoAxesCombined size={15} aria-hidden="true" />}
              {ui(language, filter.en, filter.km)}
            </button>
          ))}
        </div>
        <p className={styles.summary} role="status" aria-live="polite" aria-atomic="true">
          {active === "ratings" ? ui(language, "6 skill areas", "ជំនាញ ៦ ផ្នែក") : ui(language, count + " technologies · " + visibleGroups.length + (visibleGroups.length === 1 ? " area" : " areas"), "បច្ចេកវិទ្យា " + count + " · ផ្នែក " + visibleGroups.length)}
        </p>
      </div>
      <div id={id + "-results"}>
        {active === "ratings" && <SkillRatings language={language} />}
        {visibleGroups.map(({ Icon, ...group }) => (
          <article className={styles.diagram} key={group.number} aria-labelledby={id + "-" + group.number}>
            <div className={styles.root}>
              <div className={styles.rootSymbol}><Icon size={28} strokeWidth={1.6} aria-hidden="true" /><span aria-hidden="true">{group.number}</span></div>
              <h3 id={id + "-" + group.number}>{text(group.title, language)}</h3>
              <p>{text(group.description, language)}</p>
            </div>
            <ul className={styles.branches} style={{ "--branch-count": group.branches.length } as CSSProperties}>
              {group.branches.map(branch => (
                <li className={styles.branch} key={branch.title.en}>
                  <h4>{text(branch.title, language)}</h4>
                  <ul className={styles.technologies}>
                    {branch.items.map(item => <li className={styles.technology} key={item}><SkillBadge name={item} /><span>{item}</span></li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
