"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Award, Check, Code2, HeartHandshake, Network, Pause, Play, Presentation, Users } from "lucide-react";
import { ActivitiesHero } from "@/components/activities-hero";
import { useLanguage } from "@/components/language-provider";
import { ui } from "@/data/portfolio";
import styles from "./activities-showcase.module.css";

type ActivitySlide = { src: string; alt: string; caption: string; kmCaption: string };

const workshopSlides: ActivitySlide[] = [
  { src: "/images/backendworkshop-1.png", alt: "Chhea Chhouy speaking at the PNC Backend Workshop", caption: "Making backend concepts practical for PNC Generation 2027", kmCaption: "ធ្វើឱ្យគំនិត Backend កាន់តែអាចយល់បានសម្រាប់និស្សិតជំនាន់ ២០២៧" },
  { src: "/images/backendworkshop-2.png", alt: "PNC Generation 2027 students attending the Backend Workshop", caption: "A focused session with the next generation of developers", kmCaption: "វគ្គចែករំលែកដ៏ផ្តោតជាមួយអ្នកអភិវឌ្ឍន៍ជំនាន់ថ្មី" },
  { src: "/images/backendworkshop-3.png", alt: "PNC students taking part in the Backend Workshop", caption: "Turning questions into a stronger understanding of backend development", kmCaption: "បម្លែងសំណួរទៅជាការយល់ដឹងកាន់តែច្បាស់អំពីការអភិវឌ្ឍ Backend" },
  { src: "/images/backendworkshop.png", alt: "Chhea Chhouy with PNC Generation 2027 after the Backend Workshop", caption: "Sharing experience with PNC Generation 2027", kmCaption: "ចែករំលែកបទពិសោធន៍ជាមួយនិស្សិត PNC ជំនាន់ ២០២៧" },
];

const mentorSlides: ActivitySlide[] = [
  { src: "/images/activities/image-2.png", alt: "Chhea Chhouy receiving his volunteer mentor certificate at PNC", caption: "Recognition for mentoring and guiding the VC1 project", kmCaption: "ការទទួលស្គាល់ចំពោះការណែនាំគម្រោង VC1" },
  { src: "/images/activities/cerlaborate.JPG", alt: "Chhea Chhouy with fellow volunteer mentors and project participants", caption: "A shared milestone with the mentoring community", kmCaption: "ព្រឹត្តិការណ៍ដ៏មានន័យជាមួយសហគមន៍អ្នកណែនាំ" },
  { src: "/images/activities/image-1.JPG", alt: "Volunteer mentors celebrating with their certificates", caption: "Celebrating the people behind the projects", kmCaption: "អបអរសាទរអ្នកដែលនៅពីក្រោយគម្រោង" },
];

const internshipSlides: ActivitySlide[] = [
  { src: "/images/activities/activitie-1/internship-1.jpg", alt: "Chhea Chhouy with The NGO Forum on Cambodia internship team", caption: "Learning and contributing with The NGO Forum on Cambodia team", kmCaption: "ការរៀន និងរួមចំណែកជាមួយក្រុម The NGO Forum on Cambodia" },
  { src: "/images/activities/activitie-1/internship-3.png", alt: "Chhea Chhouy presenting work during his internship", caption: "Sharing progress, ideas and practical solutions", kmCaption: "ចែករំលែកវឌ្ឍនភាព គំនិត និងដំណោះស្រាយជាក់ស្តែង" },
  { src: "/images/activities/activitie-1/internship-4.png", alt: "Chhea Chhouy with fellow interns at The NGO Forum on Cambodia", caption: "Working alongside an interdisciplinary internship team", kmCaption: "ធ្វើការរួមគ្នាជាមួយក្រុមអ្នកហាត់ការចម្រុះជំនាញ" },
  { src: "/images/activities/activitie-1/internship.jpg", alt: "Chhea Chhouy receiving a certificate of appreciation", caption: "Certificate of appreciation for commitment and contribution", kmCaption: "វិញ្ញាបនបត្រកោតសរសើរសម្រាប់ការប្តេជ្ញាចិត្ត និងការរួមចំណែក" },
];


function ActivityCarousel({ slides, label }: { slides: ActivitySlide[]; label: string }) {
  const { language } = useLanguage();
  const [active, setActive] = useState(0);
  // Visitors choose when to start motion; choosing a photo stops rotation.
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!playing || hovered) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, [playing, hovered, slides.length]);

  const choose = (index: number) => {
    setPlaying(false);
    setActive((index + slides.length) % slides.length);
  };
  const slide = slides[active];

  return (
    <div className={styles.gallery} role="region" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (!(event.target instanceof Element) || !event.target.closest("[data-slideshow-control]")) setPlaying(false);
      }}>
      <figure className={styles.figure}>
        <div className={styles.stage}>
          <Image src={slide.src} alt={ui(language, slide.alt, slide.kmCaption)} fill sizes="(max-width: 850px) 100vw, (max-width: 1264px) 60vw, 720px" className={styles.photo} />
        </div>
        <figcaption className={styles.captionBar}>
          <div className={styles.caption} aria-live={playing ? "off" : "polite"} aria-atomic="true">
            <span className={styles.photoCount}>{String(active + 1).padStart(2, "0")} <span>/ {String(slides.length).padStart(2, "0")}</span></span>
            <p>{ui(language, slide.caption, slide.kmCaption)}</p>
          </div>
          <div className={styles.controls}>
            <button type="button" onClick={() => choose(active - 1)} aria-label={ui(language, "Previous photo", "រូបថតមុន")}><ArrowLeft size={17} /></button>
            <button type="button" data-slideshow-control onClick={() => setPlaying((current) => !current)} aria-label={playing ? ui(language, "Pause slideshow", "ផ្អាកស្លាយ") : ui(language, "Play slideshow", "ចាប់ផ្តើមស្លាយ")}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
            <button type="button" onClick={() => choose(active + 1)} aria-label={ui(language, "Next photo", "រូបថតបន្ទាប់")}><ArrowRight size={17} /></button>
          </div>
        </figcaption>
      </figure>
      <div className={styles.thumbnails} role="group" aria-label={ui(language, "Choose photo", "ជ្រើសរើសរូបថត")}>
        {slides.map((item, index) => (
          <button key={item.src} type="button" className={styles.thumbnail} onClick={() => choose(index)} aria-pressed={index === active} aria-label={`${ui(language, "Show photo", "បង្ហាញរូបថត")} ${index + 1}: ${ui(language, item.caption, item.kmCaption)}`}>
            <Image src={item.src} alt="" fill sizes="100px" />
            <span>{String(index + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ActivitiesShowcase() {
  const { language } = useLanguage();
  const activities = [
    {
      id: "backend-workshop", category: ui(language, "Speaking & sharing", "ការចែករំលែកចំណេះដឹង"),
      title: ui(language, "PNC Backend Workshop", "សិក្ខាសាលា Backend នៅ PNC"),
      summary: ui(language, "Making backend development practical for the next generation of developers.", "ចែករំលែកការអភិវឌ្ឍ Backend ជាក់ស្តែងជាមួយអ្នកអភិវឌ្ឍន៍ជំនាន់ថ្មី។"),
      organization: ui(language, "PNC · Generation 2027", "PNC · ជំនាន់ ២០២៧"),
      logo: "/images/organizations/pnc.png", logoAlt: "Passerelles numériques Cambodia",
      meta: ui(language, "Guest speaker · 25 October 2026", "វាគ្មិន · ២៥ តុលា ២០២៦"),
      slides: workshopSlides, highlightsTitle: ui(language, "What I shared", "អ្វីដែលខ្ញុំបានចែករំលែក"),
      highlights: [
        { icon: Code2, title: ui(language, "Backend essentials", "មូលដ្ឋានគ្រឹះ Backend"), description: ui(language, "Requests, business logic and secure data handling, explained through practical examples.", "ពន្យល់អំពីសំណើ តក្កវិជ្ជាអាជីវកម្ម និងការគ្រប់គ្រងទិន្នន័យដោយសុវត្ថិភាព តាមរយៈឧទាហរណ៍ជាក់ស្តែង។") },
        { icon: Network, title: ui(language, "Connecting the system", "ការភ្ជាប់ប្រព័ន្ធ"), description: ui(language, "How interfaces, APIs, backend services and databases work together.", "របៀបដែលចំណុចប្រទាក់ APIs សេវា Backend និងមូលដ្ឋានទិន្នន័យធ្វើការរួមគ្នា។") },
        { icon: Presentation, title: ui(language, "Lessons from real projects", "មេរៀនពីគម្រោងពិត"), description: ui(language, "Understanding requirements, solving problems and delivering as a team.", "ការយល់តម្រូវការ ការដោះស្រាយបញ្ហា និងការប្រគល់ការងារជាក្រុម។") },
      ],
    },
    {
      id: "vc1-mentorship", category: ui(language, "Mentorship & community", "ការណែនាំ និងសហគមន៍"),
      title: ui(language, "Volunteer mentorship · VC1", "ការណែនាំស្ម័គ្រចិត្ត · VC1"),
      summary: ui(language, "Helping junior students turn a project idea into something they can proudly deliver.", "ជួយនិស្សិតជំនាន់ក្រោយបម្លែងគំនិតគម្រោងទៅជាលទ្ធផលដែលពួកគេមានមោទនភាព។"),
      organization: "Passerelles numériques Cambodia",
      logo: "/images/organizations/pnc.png", logoAlt: "Passerelles numériques Cambodia",
      meta: ui(language, "Volunteer mentor · Virtual Company One", "អ្នកណែនាំស្ម័គ្រចិត្ត · Virtual Company One"),
      slides: mentorSlides, highlightsTitle: ui(language, "How I supported the team", "របៀបដែលខ្ញុំគាំទ្រក្រុម"),
      highlights: [
        { icon: Network, title: ui(language, "Start with a clear plan", "ចាប់ផ្តើមដោយផែនការច្បាស់លាស់"), description: ui(language, "Connect requirements with practical planning, teamwork and project milestones.", "ភ្ជាប់តម្រូវការជាមួយការរៀបចំផែនការ ការធ្វើការជាក្រុម និងដំណាក់កាលសំខាន់ៗនៃគម្រោង។") },
        { icon: Users, title: ui(language, "Build together", "កសាងរួមគ្នា"), description: ui(language, "Guide decisions, work through challenges and keep the team moving forward.", "ណែនាំការសម្រេចចិត្ត ដោះស្រាយបញ្ហា និងជួយក្រុមបន្តឆ្ពោះទៅមុខ។") },
        { icon: Check, title: ui(language, "Finish with confidence", "បញ្ចប់ដោយទំនុកចិត្ត"), description: ui(language, "Support delivery and review, then celebrate the work behind the result.", "គាំទ្រការប្រគល់ និងត្រួតពិនិត្យការងារ រួចអបអរសាទរការខិតខំដែលនៅពីក្រោយលទ្ធផល។") },
      ],
    },
    {
      id: "ngo-internship", category: ui(language, "Internship & contribution", "ការហាត់ការ និងការរួមចំណែក"),
      title: ui(language, "Building for meaningful work.", "កសាងដើម្បីការងារដ៏មានន័យ។"),
      summary: ui(language, "Supporting the MACOR team with a web-based system that simplifies everyday workflows.", "គាំទ្រក្រុម MACOR ជាមួយប្រព័ន្ធតាមវេបដែលជួយសម្រួលលំហូរការងារប្រចាំថ្ងៃ។"),
      organization: "The NGO Forum on Cambodia",
      logo: "/images/organizations/ngo-forum-cambodia.png", logoAlt: "The NGO Forum on Cambodia",
      meta: ui(language, "Full-Stack Developer Intern · 6 months", "អ្នកហាត់ការ Full-Stack Developer · ៦ ខែ"),
      slides: internshipSlides, highlightsTitle: ui(language, "My contribution", "ការរួមចំណែករបស់ខ្ញុំ"),
      highlights: [
        { icon: Network, title: ui(language, "Simpler workflows", "លំហូរការងារកាន់តែងាយស្រួល"), description: ui(language, "Build and improve the MACOR department’s workflow automation system.", "បង្កើត និងកែលម្អប្រព័ន្ធស្វ័យប្រវត្តិកម្មលំហូរការងាររបស់ផ្នែក MACOR។") },
        { icon: Code2, title: ui(language, "Across the full stack", "ការអភិវឌ្ឍ Full Stack"), description: ui(language, "Connect interfaces, application logic and data with practical system support.", "ភ្ជាប់ចំណុចប្រទាក់ តក្កវិជ្ជាកម្មវិធី និងទិន្នន័យ ជាមួយការគាំទ្រប្រព័ន្ធជាក់ស្តែង។") },
        { icon: HeartHandshake, title: ui(language, "Learn through collaboration", "រៀនតាមរយៈការសហការ"), description: ui(language, "Share progress with colleagues and deliver technology for real operations.", "ចែករំលែកវឌ្ឍនភាពជាមួយសហការី និងផ្តល់បច្ចេកវិទ្យាសម្រាប់ប្រតិបត្តិការជាក់ស្តែង។") },
      ],
    },
  ];

  return (
    <main id="main-content" className="activities-page">
      <ActivitiesHero language={language} />
      {activities.map((activity, index) => (
        <section key={activity.id} id={activity.id} className={styles.section} aria-labelledby={`${activity.id}-title`}>
          <div className="container">
            <div className={styles.sectionLabel}><span>{String(index + 1).padStart(2, "0")} / 03</span><span>{activity.category}</span></div>
            <header className={styles.heading}>
              <div><h2 id={`${activity.id}-title`}>{activity.title}</h2><p>{activity.summary}</p></div>
              <div className={styles.organization}>
                <div className={styles.logo}><Image src={activity.logo} alt={activity.logoAlt} width={64} height={48} /></div>
                <div><strong>{activity.organization}</strong><span>{activity.meta}</span></div>
              </div>
            </header>
            <div className={styles.layout}>
              <ActivityCarousel slides={activity.slides} label={activity.title} />
              <aside className={styles.story} aria-label={activity.highlightsTitle}>
                <div className={styles.storyHeading}><span className={styles.smallLine} /><h3>{activity.highlightsTitle}</h3></div>
                <ol className={styles.highlights}>
                  {activity.highlights.map(({ icon: Icon, title, description }, highlightIndex) => (
                    <li key={title}>
                      <span className={styles.highlightIcon}><Icon size={19} aria-hidden="true" /></span>
                      <div><span className={styles.step}>{String(highlightIndex + 1).padStart(2, "0")}</span><h4>{title}</h4><p>{description}</p></div>
                    </li>
                  ))}
                </ol>
                {activity.id === "ngo-internship" && (
                  <div className={styles.award}><Award size={24} aria-hidden="true" /><div>
                    <span>{ui(language, "Recognition", "ការទទួលស្គាល់")}</span>
                    <strong>{ui(language, "Certificate of Appreciation", "វិញ្ញាបនបត្រកោតសរសើរ")}</strong>
                    <p>{ui(language, "For commitment and contribution during the internship.", "សម្រាប់ការប្តេជ្ញាចិត្ត និងការរួមចំណែកក្នុងអំឡុងពេលហាត់ការ។")}</p>
                  </div></div>
                )}
              </aside>
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}
