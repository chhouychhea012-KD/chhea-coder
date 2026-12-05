import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, BriefcaseBusiness, Check, Code2, Flag, GraduationCap, Languages, Lightbulb, Network, Users } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { schoolExperience } from "@/data/experience";
import { education, languages, text, ui, workshops } from "@/data/portfolio";
import { projectHref } from "@/lib/routes";
import { HighSchoolJourney } from "@/components/high-school-journey";
import styles from "./education-overview.module.css";

const roadmap = [
  { label: ["Term 1", "ឆមាសទី១"], title: ["Computing foundations", "មូលដ្ឋានកុំព្យូទ័រ"], topics: ["Logic, BCU, Microsoft Office, UI design and typing.", "តក្កវិជ្ជា BCU, Microsoft Office ការរចនា UI និងការវាយអក្សរ។"] },
  { label: ["Term 2", "ឆមាសទី២"], title: ["Web design and algorithms", "ការរចនាគេហទំព័រ និងក្បួនដោះស្រាយ"], topics: ["Algorithms, web design and version control with Git.", "ក្បួនដោះស្រាយ ការរចនាគេហទំព័រ និងការគ្រប់គ្រងកំណែដោយប្រើ Git។"] },
  { label: ["Term 3", "ឆមាសទី៣"], title: ["Application development", "ការអភិវឌ្ឍកម្មវិធី"], topics: ["JavaScript, PHP, databases, Git, Node.js and introductory OOP. Project management and software deployment.", "JavaScript, PHP មូលដ្ឋានទិន្នន័យ Git, Node.js និងមូលដ្ឋាន OOP។ ការគ្រប់គ្រងគម្រោង និងការដាក់កម្មវិធីឱ្យប្រើប្រាស់។"] },
  { label: ["VC1", "VC1"], title: ["Virtual Company 1", "ក្រុមហ៊ុននិម្មិតទី១"], projectId: "pos" },
  { label: ["Term 4", "ឆមាសទី៤"], title: ["Full-stack frameworks", "Framework សម្រាប់ Full-stack"], topics: ["Object-oriented programming, Laravel and Vue.js.", "ការសរសេរកម្មវិធីបែបវត្ថុ Laravel និង Vue.js។"] },
  { label: ["VC2", "VC2"], title: ["Virtual Company 2", "ក្រុមហ៊ុននិម្មិតទី២"], projectId: "leave" },
  { label: ["Internship", "កម្មសិក្សា"], title: ["Company placement", "ការអនុវត្តនៅក្រុមហ៊ុន"], topics: ["On-the-job training with a company.", "ការបណ្តុះបណ្តាលតាមរយៈការអនុវត្តការងារនៅក្រុមហ៊ុន។"] },
  { label: ["State exam", "ប្រឡងរដ្ឋ"], title: ["Final assessment", "ការវាយតម្លៃចុងក្រោយ"], topics: ["OOP, databases, PL and English.", "OOP មូលដ្ឋានទិន្នន័យ PL និងភាសាអង់គ្លេស។"] },
] as const;


const stageIcons = [Lightbulb, Code2, Network, Users, Code2, Users, BriefcaseBusiness, GraduationCap];

export function EducationOverview({ language }: { language: Language }) {
  const translate = (pair: readonly [string, string]) => ui(language, ...pair);
  const pnc = education.find(entry => entry.institution.includes("PNC"));
  const otherEducation = education.filter(entry => entry !== pnc);

  return (
    <div className={styles.overview}>
      <section className={styles.feature} aria-labelledby="pnc-education-title">
        <div className={styles.featureCopy}>
          <div className={styles.identity}>
            <Image src="/images/organizations/pnc.png" alt="" width={56} height={56} className={styles.logo} />
            <div><span className={styles.eyebrow}>{ui(language, "My foundation", "មូលដ្ឋានគ្រឹះរបស់ខ្ញុំ")}</span><p>{ui(language, "2024–2026 · Graduated", "២០២៤–២០២៦ · បានបញ្ចប់ការសិក្សា")}</p></div>
          </div>
          <h3 id="pnc-education-title">Passerelles numériques Cambodia</h3>
          <p className={styles.qualification}>{pnc ? text(pnc.credential, language) : ui(language, "Associate Degree · Web Programming", "បរិញ្ញាបត្ររង · ការសរសេរកម្មវិធីវេប")}</p>
          <p className={styles.description}>{ui(language, "Two years connecting technical foundations with real project work — from the first lines of code to team delivery and a professional internship.", "រយៈពេលពីរឆ្នាំនៃការភ្ជាប់មូលដ្ឋានបច្ចេកទេសជាមួយគម្រោងជាក់ស្តែង ចាប់ពីការសរសេរកូដដំបូង រហូតដល់ការប្រគល់ការងារជាក្រុម និងកម្មសិក្សាវិជ្ជាជីវៈ។")}</p>
          <ul className={styles.focusAreas}>
            <li><Code2 size={17} aria-hidden="true" />{ui(language, "Web development", "ការអភិវឌ្ឍវេប")}</li>
            <li><Users size={17} aria-hidden="true" />{ui(language, "Team projects", "គម្រោងជាក្រុម")}</li>
            <li><BriefcaseBusiness size={17} aria-hidden="true" />{ui(language, "Workplace learning", "ការរៀននៅកន្លែងធ្វើការ")}</li>
          </ul>
        </div>
        <figure className={styles.campus}>
          <Image src="/images/pnc-campus.png" alt={ui(language, "PNC school building and tree-lined campus courtyard", "អគារសាលា PNC និងទីធ្លាសាលាដែលមានដើមឈើ")} width={1233} height={913} sizes="(max-width: 800px) 100vw, 560px" />
          <figcaption><span>{ui(language, "The place where it started.", "កន្លែងដែលដំណើរនេះបានចាប់ផ្តើម។")}</span><span>{ui(language, "Campus image · Google Maps", "រូបភាពសាលា · Google Maps")}</span></figcaption>
        </figure>
      </section>

      <section className={styles.roadmap} aria-labelledby="pnc-roadmap-title">
        <header className={styles.roadmapHeading}>
          <div><span className={styles.eyebrow}>{ui(language, "From learning to doing", "ពីការរៀនទៅការអនុវត្ត")}</span><h3 id="pnc-roadmap-title">{ui(language, "My two-year learning journey", "ដំណើរសិក្សារយៈពេលពីរឆ្នាំរបស់ខ្ញុំ")}</h3></div>
          <span className={styles.completion}><Check size={15} aria-hidden="true" />{ui(language, "8 milestones · Completed", "៨ ដំណាក់កាល · បានបញ្ចប់")}</span>
        </header>
        <ol className={styles.stages}>
          {roadmap.map((stage, index) => {
            const Icon = stageIcons[index];
            const project = "projectId" in stage ? schoolExperience.find(entry => entry.id === stage.projectId) : undefined;
            return (
              <li key={stage.label[0]} className={styles.stage}>
                <div className={styles.node}><Icon size={23} strokeWidth={1.6} aria-hidden="true" /><span>{String(index + 1).padStart(2, "0")}</span></div>
                <div className={styles.stageBody}>
                  <span className={styles.stageLabel}>{translate(stage.label)}</span>
                  <h4>{translate(stage.title)}</h4>
                  {"topics" in stage && <p>{translate(stage.topics)}</p>}
                  {project?.projectSlug && <Link href={projectHref(project.projectSlug, language)}>{text(project.title, language)}<ArrowUpRight size={14} aria-hidden="true" /></Link>}
                </div>
              </li>
            );
          })}
        </ol>
        <div className={styles.finish}><Flag size={16} aria-hidden="true" /><span>{ui(language, "Graduated in Web Programming · 2026", "បញ្ចប់ការសិក្សាផ្នែក Web Programming · ២០២៦")}</span></div>
      </section>

      <section className={styles.academic} aria-labelledby="academic-title">
        <header className={styles.blockHeading}><GraduationCap size={22} aria-hidden="true" /><h3 id="academic-title">{ui(language, "My academic path", "ដំណើរនៃការអប់រំរបស់ខ្ញុំ")}</h3></header>
        <ol className={styles.degrees}>
          {otherEducation.map(entry => (
            <li key={entry.institution}>
              <div className={styles.period}><span className={styles.dot} />{text(entry.period, language)}</div>
              <div className={styles.degreeBody}>
                <h4>{text(entry.credential, language)}</h4>
                <p>{entry.institution}</p>
                {entry.institution === "Pouk General and Technical High School" && <HighSchoolJourney language={language} />}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <div className={styles.supporting}>
        <section aria-labelledby="education-workshops-title">
          <header className={styles.blockHeading}><BookOpen size={21} aria-hidden="true" /><h3 id="education-workshops-title">{ui(language, "Learning & workshops", "ការសិក្សា និងសិក្ខាសាលា")}</h3></header>
          <ul className={styles.workshops}>{workshops.map(item => <li key={item.en}><Check size={14} aria-hidden="true" />{text(item, language)}</li>)}</ul>
        </section>
        <section aria-labelledby="education-languages-title">
          <header className={styles.blockHeading}><Languages size={21} aria-hidden="true" /><h3 id="education-languages-title">{ui(language, "Languages", "ភាសា")}</h3></header>
          <dl className={styles.languages}>{languages.map(item => <div key={item.language.en}><dt>{text(item.language, language)}</dt><dd>{text(item.level, language)}</dd></div>)}</dl>
        </section>
      </div>
    </div>
  );
}
