"use client";

import { useId, useState, type CSSProperties } from "react";
import { Cloud, Code2, Database, Layers3, ServerCog, Workflow } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { ui } from "@/data/portfolio";
import styles from "./skill-ratings.module.css";

// Portfolio owner's self-assessments, each measured independently out of 100.
const ratings = [
  { en: "Full stack", km: "Full stack", score: 95, color: "#7295ff", Icon: Layers3 },
  { en: "Frontend", km: "ផ្នែកខាងមុខ", score: 85, color: "#a18af5", Icon: Code2 },
  { en: "Backend", km: "ផ្នែកខាងក្រោយ", score: 90, color: "#43b8ce", Icon: ServerCog },
  { en: "Databases", km: "មូលដ្ឋានទិន្នន័យ", score: 87, color: "#45b798", Icon: Database },
  { en: "DevOps", km: "DevOps", score: 80, color: "#e6af55", Icon: Cloud },
  { en: "Tools", km: "ឧបករណ៍", score: 80, color: "#e18aab", Icon: Workflow },
];

export function SkillRatings({ language }: { language: Language }) {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const current = ratings[selected];
  const Icon = current.Icon;

  return (
    <section className={styles.ratings} aria-labelledby={`${id}-title`}>
      <div className={styles.heading}>
        <div>
          <h3 id={`${id}-title`}>{ui(language, "My technical experience", "បទពិសោធន៍បច្ចេកទេសរបស់ខ្ញុំ")}</h3>
          <p>{ui(language, "Self-assessed proficiency, based on hands-on experience.", "ការវាយតម្លៃជំនាញដោយខ្លួនឯង ផ្អែកលើបទពិសោធន៍អនុវត្តផ្ទាល់។")}</p>
        </div>
        <span className={styles.scaleLabel}>{ui(language, "SCALE", "មាត្រដ្ឋាន")} <strong>0–100%</strong></span>
      </div>
      <div className={styles.layout}>
        <div className={styles.spotlight} style={{ "--rating-color": current.color } as CSSProperties}>
          <div className={styles.ring}>
            <svg viewBox="0 0 220 220" aria-hidden="true" focusable="false">
              <circle className={styles.track} cx="110" cy="110" r="92" />
              <circle className={styles.arc} cx="110" cy="110" r="92" pathLength="100" strokeDasharray={`${current.score} 100`} transform="rotate(-90 110 110)" />
            </svg>
            <div className={styles.ringContent} aria-hidden="true">
              <Icon size={23} strokeWidth={1.6} />
              <strong>{current.score}<span>%</span></strong>
              <span>{ui(language, "PROFICIENCY", "កម្រិតជំនាញ")}</span>
            </div>
          </div>
          <p className={styles.selection} id={`${id}-selection`} role="status" aria-live="polite" aria-atomic="true">
            {ui(language, current.en, current.km)}<span className="sr-only">: {current.score}%</span>
          </p>
          <p className={styles.hint}>{ui(language, "Select a skill to explore its rating.", "ជ្រើសរើសជំនាញដើម្បីមើលកម្រិត។")}</p>
        </div>
        <div className={styles.chart} role="group" aria-label={ui(language, "Technical skill ratings", "កម្រិតជំនាញបច្ចេកទេស")}>
          <div className={styles.axis} aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
          <ul className={styles.rows}>
            {ratings.map((rating, index) => {
              const RowIcon = rating.Icon;
              return (
                <li key={rating.en}>
                  <button className={styles.row} type="button" aria-pressed={selected === index} aria-controls={`${id}-selection`} onClick={() => setSelected(index)} style={{ "--rating-color": rating.color, "--rating-width": `${rating.score}%` } as CSSProperties}>
                    <span className={styles.rowHeading}><span className={styles.label}><RowIcon size={17} strokeWidth={1.7} aria-hidden="true" />{ui(language, rating.en, rating.km)}</span><strong>{rating.score}%</strong></span>
                    <span className={styles.barTrack} aria-hidden="true"><span className={styles.bar} /></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
