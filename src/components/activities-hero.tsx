import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowLeft, BriefcaseBusiness, Presentation, UsersRound } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { ui } from "@/data/portfolio";
import styles from "./activities-hero.module.css";

const highlights = [
  { id: "backend-workshop", Icon: Presentation, en: "Speaking", km: "វាគ្មិន", title: "PNC Backend Workshop", kmTitle: "សិក្ខាសាលា Backend នៅ PNC", detail: "Sharing with Generation 2027", kmDetail: "ចែករំលែកជាមួយជំនាន់ ២០២៧" },
  { id: "vc1-mentorship", Icon: UsersRound, en: "Mentorship", km: "ការណែនាំ", title: "VC1 Volunteer Mentor", kmTitle: "អ្នកណែនាំស្ម័គ្រចិត្ត VC1", detail: "Guiding junior project teams", kmDetail: "ណែនាំក្រុមគម្រោងនិស្សិតជំនាន់ក្រោយ" },
  { id: "ngo-internship", Icon: BriefcaseBusiness, en: "Internship", km: "ការហាត់ការ", title: "The NGO Forum on Cambodia", kmTitle: "The NGO Forum on Cambodia", detail: "Full-Stack Developer Intern", kmDetail: "អ្នកហាត់ការ Full-Stack Developer" },
];

export function ActivitiesHero({ language }: { language: Language }) {
  return (
    <section className={styles.hero} aria-labelledby="activities-heading">
      <div className="container">
        <Link className={styles.back} href={language === "km" ? "/home/km" : "/home"}><ArrowLeft size={16} aria-hidden="true" />{ui(language, "Portfolio home", "ទំព័រដើមផលប័ត្រ")}</Link>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <div className="eyebrow"><span className="eyebrow-dash" />{ui(language, "ACTIVITIES & ACHIEVEMENTS", "សកម្មភាព និងសមិទ្ធផល")}</div>
            <h1 id="activities-heading"><span>{ui(language, "Learning by doing.", "រៀនតាមការអនុវត្ត។")}</span><span className={styles.accent}>{ui(language, "Growing together.", "រីកចម្រើនជាមួយគ្នា។")}</span></h1>
            <p>{ui(language, "Workshops, volunteer mentoring and hands-on development. Sharing experience at PNC and contributing at The NGO Forum on Cambodia.", "សិក្ខាសាលា ការណែនាំស្ម័គ្រចិត្ត និងការអភិវឌ្ឍជាក់ស្តែង។ ចែករំលែកបទពិសោធន៍នៅ PNC និងរួមចំណែកនៅ The NGO Forum on Cambodia។")}</p>
            <a className={styles.explore} href="#backend-workshop">{ui(language, "Explore the activities", "ស្វែងយល់ពីសកម្មភាព")}<ArrowDownRight size={18} aria-hidden="true" /></a>
          </div>
          <figure className={styles.feature}>
            <div className={styles.photo}>
              <Image src="/images/backendworkshop-1.png" alt={ui(language, "Chhea sharing backend development experience with students at PNC", "Chhea ចែករំលែកបទពិសោធន៍អភិវឌ្ឍ Backend ជាមួយនិស្សិតនៅ PNC")} width={1280} height={853} sizes="(max-width: 800px) 100vw, 520px" preload />
            </div>
            <figcaption><span>{ui(language, "A moment of sharing", "ពេលវេលានៃការចែករំលែក")}</span><span>PNC <span aria-hidden="true">·</span> {ui(language, "25 Oct 2026", "២៥ តុលា ២០២៦")}</span></figcaption>
          </figure>
        </div>
        <nav className={styles.highlights} aria-label={ui(language, "Explore activity sections", "ស្វែងយល់តាមផ្នែកសកម្មភាព")}>
          {highlights.map(({ Icon, ...item }, index) => (
            <a key={item.id} href={`#${item.id}`} className={styles.highlight}>
              <span className={styles.overline}><span aria-hidden="true">0{index + 1}</span>{ui(language, item.en, item.km)}</span>
              <div className={styles.highlightTitle}><Icon size={20} strokeWidth={1.6} aria-hidden="true" /><span>{ui(language, item.title, item.kmTitle)}</span><ArrowDownRight size={17} aria-hidden="true" /></div>
              <span className={styles.detail}>{ui(language, item.detail, item.kmDetail)}</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
