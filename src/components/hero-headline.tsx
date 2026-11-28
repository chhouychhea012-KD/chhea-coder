import type { CSSProperties } from "react";
import type { Language } from "@/components/language-provider";
import styles from "./hero-headline.module.css";

const headline = "I build useful digital products with clarity & care.";
const parts = [
  { text: "I build ", className: "" },
  { text: "useful digital products", className: "gradient-text" },
  { text: " with clarity & care", className: "" },
  { text: ".", className: "period" },
];

export function HeroHeadline({ language }: { language: Language }) {
  // Keep Khmer shaping intact instead of splitting its connected characters.
  if (language === "km") {
    return <h1>ខ្ញុំបង្កើត <span className="gradient-text">ផលិតផលឌីជីថលមានប្រយោជន៍</span> ដោយយកចិត្តទុកដាក់<span className="period">.</span></h1>;
  }

  return <h1 className={styles.headline}>
    <span className="sr-only">{headline}</span>
    <span aria-hidden="true">
      {parts.map((part, partIndex) => <span className={part.className} key={part.text}>
        {Array.from(part.text.matchAll(/\S+|\s+/g)).map((match, wordIndex) => {
          const word = match[0];
          const offset = parts.slice(0, partIndex).reduce((total, item) => total + item.text.length, 0) + match.index;
          if (/^\s+$/.test(word)) {
            return word;
          }
          return <span className={styles.word} key={wordIndex}>
            {Array.from(word).map((letter, index) => {
              const delay = 180 + (offset + index) * 48;
              return <span
                key={index}
                className={styles.letter}
                style={{ "--typing-delay": `${delay}ms` } as CSSProperties}
              >{letter}</span>;
            })}
          </span>;
        })}
      </span>)}
    </span>
  </h1>;
}
