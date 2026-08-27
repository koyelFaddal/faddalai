"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Icon from "../components/Icon";
import SupportPage from "./support/page";

const GeneratedPageContent = dynamic(() => import("./GeneratedPageContent"));

type MainContentProps = {
  activePage: string;
  serviceDropdownVisible: boolean;
  onSelectMenu: (id: string) => void;
};

const derivedPages: Record<string, { eyebrow: string; title: string; body: string; points: string[] }> = {
  "AI Tools": {
    eyebrow: "AI Insights",
    title: "AI Tools",
    body: "A practical bridge from AI research into usable systems, curated for teams that need dependable tools, workflows, and implementation direction.",
    points: ["Tool discovery and evaluation", "Workflow-fit recommendations", "Implementation-ready resources"],
  },
  "AI Opportunity Scanner": {
    eyebrow: "Faddal AI Lab",
    title: "AI Opportunity Scanner",
    body: "A guided lab experience for spotting where AI can remove friction, improve decisions, and create measurable business value.",
    points: ["Map repetitive work", "Prioritize high-value AI use cases", "Create an implementation shortlist"],
  },
  "AI Prompt Generator": {
    eyebrow: "Faddal AI Lab",
    title: "AI Prompt Generator",
    body: "Generate sharper prompts for business, training, automation, and content workflows using structured AI thinking instead of trial-and-error prompting.",
    points: ["Role-based prompt framing", "Reusable prompt patterns", "Clear output quality checks"],
  },
  "AI Automation Finder": {
    eyebrow: "Faddal AI Lab",
    title: "AI Automation Finder",
    body: "Identify workflows where automation can coordinate data, decisions, approvals, and handoffs without adding complexity for the user.",
    points: ["Process discovery", "Automation readiness scoring", "Next-step workflow suggestions"],
  },
  "AI Tool Recommender": {
    eyebrow: "Faddal AI Lab",
    title: "AI Tool Recommender",
    body: "Match teams with the right AI tools for their use case, skill level, and operating environment.",
    points: ["Use-case matching", "Adoption fit", "Stack compatibility"],
  },
  "Our Team": {
    eyebrow: "About",
    title: "Our Team",
    body: "Meet the people shaping FaddalAI's work across strategy, engineering, training, and applied AI transformation.",
    points: ["AI strategy leadership", "Implementation specialists", "Training and enablement teams"],
  },
};

function Hero({ hidden, onSelectMenu }: { hidden: boolean; onSelectMenu: (id: string) => void }) {
  const [placeholder, setPlaceholder] = useState("Hi, What you want to learn or get build with AI, today?");

  useEffect(() => {
    const getStoredName = () => {
      const cookieName = document.cookie
        .split("; ")
        .find((item) => item.startsWith("faddal_lead_name="))
        ?.split("=")
        .slice(1)
        .join("=");

      if (cookieName) {
        return decodeURIComponent(cookieName);
      }

      try {
        const storedLead = window.localStorage.getItem("faddal_lead");
        return storedLead ? (JSON.parse(storedLead) as { name?: string }).name || "" : "";
      } catch {
        return "";
      }
    };

    const syncPlaceholder = () => {
      const name = getStoredName();
      const firstName = name.trim().split(/\s+/)[0];
      setPlaceholder(firstName ? `Hi ${firstName}, What you want to learn or get build with AI, today?` : "Hi, What you want to learn or get build with AI, today?");
    };

    syncPlaceholder();
    window.addEventListener("storage", syncPlaceholder);
    window.addEventListener("faddal-lead-updated", syncPlaceholder);

    return () => {
      window.removeEventListener("storage", syncPlaceholder);
      window.removeEventListener("faddal-lead-updated", syncPlaceholder);
    };
  }, []);

  return (
    <div className={`${hidden ? "hidden" : ""} flex -translate-y-8 flex-col items-center justify-center w-full h-[calc(100svh-64px)] min-h-0 max-h-[calc(100svh-64px)] touch-none overscroll-none overflow-hidden px-6 py-16 lg:h-auto lg:min-h-[70vh] lg:max-h-none lg:translate-y-0 lg:touch-auto lg:overscroll-auto lg:overflow-visible`} id="hero-section">
      <h1 className="font-h1 text-4xl lg:text-h1 text-center max-w-4xl mb-12 text-on-surface leading-tight">
        AI Solutions & <br className="block md:hidden" /> AI Training <br className="block md:block" />
        <span className="text-primary">for the Future</span>
      </h1>
      <p className="text-sm lg:text-xl text-slate-500 font-h1 tracking-widest text-center mt-0 lg:-mt-8 mb-10 lg:mb-24 opacity-80 uppercase">
        Intelligence Through Depth
      </p>
      <div className="w-full max-w-3xl relative group mb-12">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-surface-variant/20 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
        <div className="relative flex items-center bg-white border border-slate-200 rounded-full p-1.5 lg:p-2 shadow-2xl">
          <div className="flex-1 px-4 lg:px-8">
            <input className="w-full border-none focus:ring-0 text-base lg:text-xl font-body-md text-slate-600 placeholder:text-slate-300 outline-none" placeholder={placeholder} type="text" />
          </div>
          <button className="bg-slate-400 text-white h-10 w-10 lg:h-12 lg:w-12 rounded-full hover:bg-slate-500 transition-all flex items-center justify-center shrink-0 mr-1" type="button">
            <Icon className="text-xl lg:text-2xl" name="arrow-up" />
          </button>
        </div>
      </div>
      <div className="text-center space-y-5 lg:space-y-4">
        <p className="font-h1 text-slate-400 tracking-[0.2em] font-medium text-[10px] lg:text-xs mb-5 lg:mb-4 uppercase">[ WHAT ARE YOU LOOKING FOR ]</p>
        <div className="flex flex-wrap gap-4 lg:gap-3 justify-center">
          <button className="px-5 lg:px-6 py-2 rounded-full border border-slate-200 bg-white text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-primary/30 transition-all" onClick={() => onSelectMenu("ai-solutions")} type="button">AI Solutions</button>
          <button className="px-5 lg:px-6 py-2 rounded-full border border-slate-200 bg-white text-slate-600 text-sm font-medium hover:bg-slate-50 hover:border-primary/30 transition-all" onClick={() => onSelectMenu("ai-training")} type="button">AI Training</button>
        </div>
      </div>
    </div>
  );
}

function DerivedSection({ page }: { page: keyof typeof derivedPages }) {
  const content = derivedPages[page];
  return (
    <section className="min-h-full px-6 py-16 lg:px-16 lg:py-20 animate-in fade-in duration-500">
      <div className="max-w-5xl mx-auto">
        <p className="text-xs uppercase tracking-[0.24em] text-primary font-bold mb-4">{content.eyebrow}</p>
        <h2 className="font-h2 text-4xl lg:text-6xl text-slate-950 mb-6">{content.title}</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed mb-10">{content.body}</p>
        <div className="grid md:grid-cols-3 gap-4">
          {content.points.map((point) => (
            <div className="glass-card rounded-2xl p-6" key={point}>
              <p className="font-h1 text-slate-900 font-bold">{point}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function MainContent({ activePage, serviceDropdownVisible, onSelectMenu }: MainContentProps) {
  useEffect(() => {
    const hero = document.getElementById("hero-section");
    const mainContent = document.getElementById("main-content");
    const dropdownContainer = document.getElementById("service-dropdown-container");
    const serviceDropdown = document.getElementById("service-dropdown");
    if (!hero || !mainContent) return;

    const syncHeroLayoutState = () => {
      const dropdownVisible =
        dropdownContainer &&
        !dropdownContainer.classList.contains("hidden") &&
        window.getComputedStyle(dropdownContainer).display !== "none";
      const dropdownActive = serviceDropdown && document.activeElement === serviceDropdown;

      hero.classList.remove("py-16", "py-10");
      hero.classList.add(dropdownVisible || dropdownActive ? "py-10" : "py-16");
      mainContent.classList.toggle("overflow-y-scroll", hero.classList.contains("hidden"));
    };

    requestAnimationFrame(syncHeroLayoutState);
    serviceDropdown?.addEventListener("focus", syncHeroLayoutState);
    serviceDropdown?.addEventListener("blur", syncHeroLayoutState);
    serviceDropdown?.addEventListener("change", syncHeroLayoutState);
    window.addEventListener("resize", syncHeroLayoutState);

    return () => {
      serviceDropdown?.removeEventListener("focus", syncHeroLayoutState);
      serviceDropdown?.removeEventListener("blur", syncHeroLayoutState);
      serviceDropdown?.removeEventListener("change", syncHeroLayoutState);
      window.removeEventListener("resize", syncHeroLayoutState);
    };
  }, [activePage, serviceDropdownVisible]);

  return (
    <div className="flex-1 inner-page-scroll" id="main-content">
      <Hero hidden={Boolean(activePage)} onSelectMenu={onSelectMenu} />
      {activePage ? activePage === "Support" ? <SupportPage /> : activePage in derivedPages ? <DerivedSection page={activePage as keyof typeof derivedPages} /> : <GeneratedPageContent activePage={activePage} /> : null}
    </div>
  );
}
