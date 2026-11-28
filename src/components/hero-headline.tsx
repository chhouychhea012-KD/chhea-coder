"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import type { Language } from "@/components/language-provider";
import styles from "./hero-headline.module.css";

const phrases = ["useful digital products", "reliable web applications", "practical business tools"];
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
const getReducedMotion = () => window.matchMedia(motionQuery).matches;
const serverReducedMotion = () => true;

function AnimatedHeadline() {
  const reducedMotion = useSyncExternalStore(subscribeToMotion, getReducedMotion, serverReducedMotion);
  const [paused, setPaused] = useState(false);
  const [typing, setTyping] = useState({ phrase: 0, count: phrases[0].length, phase: "hold" });

  useEffect(() => {
    if (paused || reducedMotion) return;
    const delay = typing.phase === "hold" ? 2400 : typing.phase === "gap" ? 350 : typing.phase === "erase" ? 32 : 65;
    const timer = window.setTimeout(() => {
      setTyping((current) => {
        if (current.phase === "hold") return { ...current, phase: "erase" };
        if (current.phase === "erase") {
          return current.count > 0 ? { ...current, count: current.count - 1 } : { ...current, phase: "gap" };
        }
        if (current.phase === "gap") return { phrase: (current.phrase + 1) % phrases.length, count: 0, phase: "type" };
        const count = current.count + 1;
        return { ...current, count, phase: count >= phrases[current.phrase].length ? "hold" : "type" };
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [typing, paused, reducedMotion]);

  return <>
    <h1 className={styles.headline}>
      <span className="sr-only">I build useful digital products, reliable web applications, and practical business tools with clarity &amp; care.</span>
      <span aria-hidden="true">
        I build
        <span className={styles.phraseSlot}>
          {phrases.map((phrase) => <span className={styles.sizingText} key={phrase}>{phrase}</span>)}
          <span className={styles.typedText + " gradient-text"}>
            {reducedMotion ? phrases[0] : phrases[typing.phrase].slice(0, typing.count)}
            {!reducedMotion && <span className={styles.cursor + (paused ? " " + styles.paused : "")} />}
          </span>
        </span>
        <span className={styles.ending}>with clarity &amp; care<span className="period">.</span></span>
      </span>
    </h1>
    {!reducedMotion && <button className={styles.motionControl} type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Resume headline animation" : "Pause headline animation"}>
      {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
      {paused ? "Resume animation" : "Pause animation"}
    </button>}
  </>;
}

export function HeroHeadline({ language }: { language: Language }) {
  // Preserve Khmer's connected character shaping.
  if (language === "km") return <h1>ខ្ញុំបង្កើត <span className="gradient-text">ផលិតផលឌីជីថលមានប្រយោជន៍</span> ដោយយកចិត្តទុកដាក់<span className="period">.</span></h1>;
  return <AnimatedHeadline />;
}
