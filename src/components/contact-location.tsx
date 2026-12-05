"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, MapPin, Navigation } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { ui } from "@/data/portfolio";
import { CONTACT_LOCATION } from "@/lib/contact-location";
import styles from "./contact-location.module.css";

const CambodiaMap = dynamic(() => import("./cambodia-map"), { ssr: false });

export function ContactLocation() {
  const { language } = useLanguage();
  const [nearby, setNearby] = useState(false);
  const section = useRef<HTMLElement>(null);
  const id = useId();

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNearby(true); observer.disconnect(); }
    }, { rootMargin: "200px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className={styles.location} aria-labelledby={id + "-heading"}>
      <header className={styles.header}>
        <div><span className={styles.eyebrow}><MapPin size={15} aria-hidden="true" />{ui(language, "Based in Cambodia", "នៅប្រទេសកម្ពុជា")}</span><h3 id={id + "-heading"}>{ui(language, "Find me in Phnom Penh.", "ទីតាំងរបស់ខ្ញុំនៅភ្នំពេញ។")}</h3></div>
        <a className={styles.directions} href={CONTACT_LOCATION.directionsUrl} target="_blank" rel="noopener noreferrer"><Navigation size={16} aria-hidden="true" />{ui(language, "Get directions", "មើលផ្លូវទៅកាន់ទីតាំង")}<ArrowUpRight size={14} aria-hidden="true" /></a>
      </header>
      <div className={styles.mapSlot}>
        {nearby ? <CambodiaMap language={language} /> : <div className={styles.placeholder}>{ui(language, "Loading Cambodia map…", "កំពុងផ្ទុកផែនទីកម្ពុជា…")}</div>}
      </div>
    </section>
  );
}
