import Image from "next/image";
import { Award, BookOpen, ClipboardCheck, PencilLine, RotateCcw } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { ui } from "@/data/portfolio";
import styles from "./high-school-journey.module.css";

const steps = [
  { Icon: BookOpen, title: ["Learn", "រៀន"], description: ["Build a clear understanding of core subjects.", "ស្វែងយល់ឱ្យច្បាស់អំពីមុខវិជ្ជាសំខាន់ៗ។"] },
  { Icon: PencilLine, title: ["Practice", "អនុវត្ត"], description: ["Apply lessons through exercises and problem-solving.", "យកមេរៀនទៅអនុវត្តតាមរយៈលំហាត់ និងការដោះស្រាយបញ្ហា។"] },
  { Icon: RotateCcw, title: ["Review", "រំឭកមេរៀន"], description: ["Revisit key ideas and learn from mistakes.", "រំឭកគំនិតសំខាន់ៗ និងរៀនពីកំហុស។"] },
  { Icon: ClipboardCheck, title: ["Exam", "ប្រឡង"], description: ["Bring that preparation to the Bac II examination.", "យកចំណេះដឹងដែលបានត្រៀមទៅប្រើក្នុងការប្រឡងបាក់ឌុប។"] },
] as const;

export function HighSchoolJourney({ language }: { language: Language }) {
  return (
    <div className={styles.journey}>
      <div className={styles.intro}>
        <figure className={styles.schoolPhoto}>
          <Image src="/images/pouk-high-school.png" alt={ui(language, "The courtyard and entrance of Pouk General and Technical High School", "ទីធ្លា និងច្រកចូលវិទ្យាល័យចំណេះទូទៅ និងបច្ចេកទេសពួក")} width={447} height={447} sizes="(max-width: 540px) 260px, 230px" />
          <figcaption>{ui(language, "Pouk General and Technical High School", "វិទ្យាល័យចំណេះទូទៅ និងបច្ចេកទេសពួក")}</figcaption>
        </figure>
        <div className={styles.achievement}>
          <span className={styles.eyebrow}>{ui(language, "Academic achievement · 2023", "សមិទ្ធផលសិក្សា · ២០២៣")}</span>
          <div className={styles.result}>
            <div className={styles.grade} aria-label={ui(language, "Grade B", "និទ្ទេស B")}><span>{ui(language, "Grade", "និទ្ទេស")}</span><strong>B</strong></div>
            <div><h5>{ui(language, "Bac II · Grade B", "បាក់ឌុប · និទ្ទេស B")}</h5><span>{ui(language, "Upper secondary education completed", "បានបញ្ចប់ការសិក្សាមធ្យមសិក្សាទុតិយភូមិ")}</span></div>
          </div>
          <p className={styles.description}>{ui(language, "Completed my high school education at Pouk General and Technical High School from 2020 to 2023, earning Grade B in the Baccalaureate (Bac II) examination.", "បានបញ្ចប់ការសិក្សានៅវិទ្យាល័យចំណេះទូទៅ និងបច្ចេកទេសពួក ពីឆ្នាំ ២០២០ ដល់ឆ្នាំ ២០២៣ ដោយទទួលបាននិទ្ទេស B ក្នុងការប្រឡងសញ្ញាបត្រមធ្យមសិក្សាទុតិយភូមិ (បាក់ឌុប)។")}</p>
          <p className={styles.reflection}>{ui(language, "An important milestone in my education, before continuing into web programming and software engineering.", "ជាដំណាក់កាលដ៏សំខាន់ក្នុងការអប់រំរបស់ខ្ញុំ មុនពេលបន្តទៅសិក្សាផ្នែកកម្មវិធីវេប និងវិស្វកម្មសូហ្វវែរ។")}</p>
        </div>
      </div>
      <section className={styles.preparation} aria-labelledby="bac-preparation-title">
        <h5 id="bac-preparation-title">{ui(language, "The path to the result", "ដំណើរឆ្ពោះទៅរកលទ្ធផល")}</h5>
        <ol className={styles.steps}>
          {steps.map(({ Icon, title, description }, index) => (
            <li key={title[0]}>
              <div className={styles.node}><Icon size={20} aria-hidden="true" /><span>{String(index + 1).padStart(2, "0")}</span></div>
              <div className={styles.stepCopy}><h6>{ui(language, title[0], title[1])}</h6><p>{ui(language, description[0], description[1])}</p></div>
            </li>
          ))}
        </ol>
        <div className={styles.outcome}><Award size={20} aria-hidden="true" /><span>{ui(language, "Baccalaureate achieved", "ទទួលបានសញ្ញាបត្របាក់ឌុប")}</span><strong>{ui(language, "Grade B · 2023", "និទ្ទេស B · ២០២៣")}</strong></div>
      </section>
    </div>
  );
}
