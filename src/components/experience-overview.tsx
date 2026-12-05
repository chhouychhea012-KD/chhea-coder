"use client";

import { useId, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BriefcaseBusiness, Building2, ChevronDown, GraduationCap, UsersRound } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { SkillBadge } from "@/components/skill-badge";
import { experiences, text, ui, workshops } from "@/data/portfolio";
import { companyVisits, mentorshipExperience, schoolExperience, type JourneyEntry } from "@/data/experience";
import { projectHref } from "@/lib/routes";
import styles from "./experience-overview.module.css";

const views = [
  { id: "work", en: "Work experience", km: "បទពិសោធន៍ការងារ", Icon: BriefcaseBusiness },
  { id: "school", en: "School projects", km: "គម្រោងសិក្សា", Icon: GraduationCap },
  { id: "mentorship", en: "Mentorship", km: "ការណែនាំ", Icon: UsersRound },
  { id: "learning", en: "Learning & visits", km: "ការសិក្សា និងទស្សនកិច្ច", Icon: Building2 },
] as const;
type View = typeof views[number]["id"];

const organizationLogos: Record<string, { src: string; compact?: boolean }> = {
  "KD GLOBAL MANAGEMENT": { src: "/images/organizations/kd-global-management.png" },
  "The NGO Forum on Cambodia": { src: "/images/organizations/ngo-forum-cambodia.png" },
  "PNC · Generation 2027": { src: "/images/organizations/pnc.png", compact: true },
  "Passerelles numériques Cambodia": { src: "/images/organizations/pnc.png", compact: true },
};

function RoleHeading({ title, organization }: { title: string; organization: string }) {
  const logo = organizationLogos[organization];
  return (
    <div className={styles.roleHeading}>
      {logo && <div className={`${styles.logoFrame} ${logo.compact ? styles.compactLogo : ""}`}>
        <Image src={logo.src} alt="" fill sizes={logo.compact ? "56px" : "112px"} className={styles.organizationLogo} />
      </div>}
      <div className={styles.identity}><h4>{title}</h4><p className={styles.organization}>{organization}</p></div>
    </div>
  );
}

function Technologies({ items, language }: { items: string[]; language: Language }) {
  return (
    <details className={styles.details}>
      <summary>{ui(language, "Technical toolkit", "ឧបករណ៍បច្ចេកទេស")}<span>{items.length}</span><ChevronDown size={15} aria-hidden="true" /></summary>
      <ul className={styles.technologies}>{items.map(item => <li key={item}><SkillBadge name={item} /><span>{item}</span></li>)}</ul>
    </details>
  );
}

function Journey({ entries, language }: { entries: JourneyEntry[]; language: Language }) {
  return <ol className={styles.timeline}>{entries.map(entry => (
    <li className={styles.entry} key={entry.id}>
      <div className={styles.meta}><span className={styles.dot} aria-hidden="true" /><span>{text(entry.period, language)}</span></div>
      <article className={styles.content}>
        <RoleHeading title={text(entry.title, language)} organization={entry.organization === "School project" ? ui(language, "School project", "គម្រោងសិក្សា") : entry.organization} />
        <p className={styles.description}>{text(entry.description, language)}</p>
        {entry.points && <ul className={styles.points}>{entry.points.map(point => <li key={point.en}>{text(point, language)}</li>)}</ul>}
        {entry.technologies && <Technologies items={entry.technologies} language={language} />}
        {entry.projectSlug && <Link className={styles.link} href={projectHref(entry.projectSlug, language)}>{ui(language, "Explore project", "មើលគម្រោង")}<ArrowUpRight size={15} aria-hidden="true" /></Link>}
        {entry.activities && <Link className={styles.link} href={language === "km" ? "/activities/km" : "/activities"}>{ui(language, "View activities & photos", "មើលសកម្មភាព និងរូបថត")}<ArrowUpRight size={15} aria-hidden="true" /></Link>}
      </article>
    </li>
  ))}</ol>;
}

export function ExperienceOverview({ language }: { language: Language }) {
  const [active, setActive] = useState<View>("work");
  const id = useId();
  const current = views.find(view => view.id === active)!;
  const counts = { work: experiences.length, school: schoolExperience.length, mentorship: mentorshipExperience.length, learning: 2 };
  return (
    <div>
      <div className={styles.filters} role="group" aria-label={ui(language, "Experience categories", "ប្រភេទបទពិសោធន៍")}>
        {views.map(({ Icon, ...view }) => <button key={view.id} type="button" aria-pressed={active === view.id} aria-controls={`${id}-content`} onClick={() => setActive(view.id)}><Icon size={17} aria-hidden="true" />{ui(language, view.en, view.km)}<span>{String(counts[view.id]).padStart(2, "0")}</span></button>)}
      </div>
      <section id={`${id}-content`} aria-labelledby={`${id}-heading`} className={styles.panel}>
        <div className={styles.panelHeading}>
          <h3 id={`${id}-heading`}>{ui(language, current.en, current.km)}</h3>
          <p role="status" aria-live="polite">{active === "work" ? ui(language, "1+ years in development · 6-month internship", "បទពិសោធន៍អភិវឌ្ឍន៍ជាង ១ ឆ្នាំ · ហាត់ការ ៦ ខែ") : active === "school" ? ui(language, "Learning through real delivery", "រៀនតាមរយៈការអនុវត្តគម្រោងពិត") : active === "mentorship" ? ui(language, "Sharing experience with the next generation", "ចែករំលែកបទពិសោធន៍ជាមួយជំនាន់ក្រោយ") : ui(language, "Beyond the classroom", "ការសិក្សាក្រៅថ្នាក់រៀន")}</p>
        </div>
        {active === "work" && <ol className={styles.timeline}>{experiences.map((experience, index) => <li className={styles.entry} key={experience.organization}>
          <div className={styles.meta}><span className={styles.dot} aria-hidden="true" /><span>{text(experience.period, language)}</span><small>{index === 0 ? ui(language, "1+ years", "ជាង ១ ឆ្នាំ") : ui(language, "6 months", "៦ ខែ")}</small></div>
          <article className={styles.content}>
            <RoleHeading title={text(experience.role, language)} organization={experience.organization} />
            <p className={styles.description}>{text(experience.description, language)}</p>
            <ul className={styles.points}>{experience.points[language].map(point => <li key={point}>{point}</li>)}</ul>
            <Technologies items={experience.technologies} language={language} />
          </article>
        </li>)}</ol>}
        {active === "school" && <Journey entries={schoolExperience} language={language} />}
        {active === "mentorship" && <Journey entries={mentorshipExperience} language={language} />}
        {active === "learning" && <div className={styles.learning}>
          <article><GraduationCap className={styles.learningIcon} size={25} aria-hidden="true" /><h4>{ui(language, "Workshops & training", "សិក្ខាសាលា និងការបណ្តុះបណ្តាល")}</h4><p>{ui(language, "Practical learning in product delivery, team collaboration and design.", "ការសិក្សាអនុវត្តអំពីការបង្កើតផលិតផល ការសហការជាក្រុម និងការរចនា។")}</p><ul className={styles.workshops}>{workshops.map(workshop => <li key={workshop.en}>{text(workshop, language)}</li>)}</ul><p>{ui(language, "Applied Jira, Git/GitHub and UI/UX practices in team projects.", "អនុវត្ត Jira, Git/GitHub និងការរចនា UI/UX ក្នុងគម្រោងជាក្រុម។")}</p></article>
          <article><Building2 className={styles.learningIcon} size={25} aria-hidden="true" /><h4>{ui(language, "Company visits", "ទស្សនកិច្ចក្រុមហ៊ុន")}</h4><p>{ui(language, "Exposure to professional workplaces through company visits.", "ស្វែងយល់ពីកន្លែងធ្វើការវិជ្ជាជីវៈ តាមរយៈទស្សនកិច្ចក្រុមហ៊ុន។")}</p><ol className={styles.companies}>{companyVisits.map((company, index) => <li key={company.name}><span className={styles.visitNumber} aria-hidden="true">0{index + 1}</span><span className={styles.visitLogo}><Image src={company.logo} alt="" fill sizes="80px" /></span><span className={styles.visitName}>{company.name}</span></li>)}</ol></article>
        </div>}
      </section>
    </div>
  );
}
