import { ArrowUpRight, Download, MapPin, Terminal, Users, Workflow } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { experiences, profile, projects, text, ui, values } from "@/data/portfolio";
import styles from "./about-overview.module.css";

const icons = [Workflow, Users, Terminal];

export function AboutOverview({ language }: { language: Language }) {
  return (
    <div>
      <div className={styles.layout}>
        <div className={styles.introduction}>
          <p className={styles.lead}>{text(profile.about, language)}</p>
          <p className={styles.detail}>{text(profile.aboutSecondary, language)}</p>
          <div className={styles.actions}>
            <a className={styles.primaryLink} href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
              {ui(language, "View CV", "មើល CV")} <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className={styles.download} href={profile.resumeUrl} download>
              <Download size={16} aria-hidden="true" />{ui(language, "Download CV", "ទាញយក CV")}
            </a>
          </div>
          <p className={styles.location}><MapPin size={15} aria-hidden="true" />{ui(language, "Phnom Penh, Cambodia", "ភ្នំពេញ ប្រទេសកម្ពុជា")}</p>
        </div>
        <div className={styles.approach}>
          <h3 className={styles.eyebrow}>{ui(language, "How I work", "របៀបធ្វើការរបស់ខ្ញុំ")}</h3>
          <ol className={styles.steps}>
            {values.map((value, index) => {
              const Icon = icons[index] ?? Workflow;
              return (
                <li className={styles.step} key={value.index}>
                  <span className={styles.symbol}><Icon size={21} strokeWidth={1.6} aria-hidden="true" /></span>
                  <div className={styles.stepCopy}>
                    <div className={styles.stepHeading}><span aria-hidden="true">{value.index}</span><h4>{text(value.title, language)}</h4></div>
                    <p>{text(value.description, language)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <dl className={styles.stats}>
        <div><dt>{ui(language, "Year of experience", "ឆ្នាំនៃបទពិសោធន៍")}</dt><dd>1<span>+</span></dd></div>
        <div><dt>{ui(language, "Project stories", "គម្រោងដែលបានកត់ត្រា")}</dt><dd>{String(projects.length).padStart(2, "0")}</dd></div>
        <div><dt>{ui(language, "Professional roles", "តួនាទីវិជ្ជាជីវៈ")}</dt><dd>{String(experiences.length).padStart(2, "0")}</dd></div>
      </dl>
    </div>
  );
}
