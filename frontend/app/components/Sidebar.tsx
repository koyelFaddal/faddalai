"use client";

import { FormEvent, useEffect, useState } from "react";
import BrandMark from "./BrandMark";
import Icon from "./Icon";
import MaterialIcon from "./MaterialIcon";
import SocialIcons from "./SocialIcons";
import { menuItems, staticMenuItems, SubMenuItem } from "../utils/menuData";

type SidebarProps = {
  activeContentTitle: string;
  activeMenu: string | null;
  mobileMenuOpen: boolean;
  onClose: () => void;
  onReset: () => void;
  onSelectMenu: (id: string) => void;
  onUpdateContent: (title: string) => void;
};

type LeadUser = {
  name: string;
  email: string;
};

type LeadApiResponse = {
  lead?: LeadUser | null;
  message?: string;
};

const LEAD_COOKIE_NAME = "faddal_lead_name";
const LEAD_COOKIE_EMAIL = "faddal_lead_email";
const LEAD_STORAGE_KEY = "faddal_lead";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const publicBasePath = process.env.NODE_ENV === "production" ? "/faddalai" : "";

const withPublicBasePath = (path: string) => {
  if (!publicBasePath || !path.startsWith("/") || path.startsWith(`${publicBasePath}/`)) return path;
  if (!path.startsWith("/asset/") && !path.startsWith("/assets/")) return path;
  return `${publicBasePath}${path}`;
};

const readCookie = (name: string) => {
  if (typeof document === "undefined") return "";

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : "";
};

const writeCookie = (name: string, value: string) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax`;
};

const saveLeadLocally = (lead: LeadUser) => {
  if (typeof window === "undefined") return;

  writeCookie(LEAD_COOKIE_NAME, lead.name);
  writeCookie(LEAD_COOKIE_EMAIL, lead.email);
  window.localStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(lead));
  window.dispatchEvent(new CustomEvent("faddal-lead-updated"));
};

const readLeadFromCookies = (): LeadUser | null => {
  const name = readCookie(LEAD_COOKIE_NAME);
  const email = readCookie(LEAD_COOKIE_EMAIL);

  return name && email ? { name, email } : null;
};

const readLeadFromStorage = (): LeadUser | null => {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(LEAD_STORAGE_KEY);
    if (!stored) return null;

    const lead = JSON.parse(stored) as Partial<LeadUser>;
    return lead.name && lead.email ? { name: lead.name, email: lead.email } : null;
  } catch {
    return null;
  }
};

const scrollContentToTop = () => {
  if (typeof window === "undefined") return;

  window.requestAnimationFrame(() => {
    document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
};

const submenuContainsTitle = (item: SubMenuItem, title: string): boolean => item.title === title || Boolean(item.children?.some((child) => submenuContainsTitle(child, title)));

function SubmenuButton({
  item,
  nested = false,
  activeTitle,
  onSelectContent,
}: {
  item: SubMenuItem;
  nested?: boolean;
  activeTitle: string;
  onSelectContent: (title: string) => void;
}) {
  const hasActiveDescendant = Boolean(activeTitle && submenuContainsTitle(item, activeTitle));
  const [open, setOpen] = useState(hasActiveDescendant);
  const hasChildren = Boolean(item.children?.length);

  useEffect(() => {
    if (hasActiveDescendant) setOpen(true);
  }, [hasActiveDescendant]);

  if (hasChildren) {
    return (
      <>
        <button className={`w-full text-left px-2 py-1 text-xs hover:text-primary transition-colors whitespace-nowrap font-semibold flex items-center justify-between rounded-md ${hasActiveDescendant ? "text-primary" : "text-slate-500"}`} onClick={() => setOpen((value) => !value)} type="button">
          <div className="flex items-center gap-1.5">
            <MaterialIcon className="!text-[15px]" name={item.icon} />
            <span>{item.title}</span>
          </div>
          <MaterialIcon className={`!text-[14px] transition-transform duration-200 ${open ? "rotate-180" : ""}`} name="expand_more" />
        </button>
        <div className={`${open ? "" : "submenu-hidden"} ${nested ? "pl-3" : "pl-3"} space-y-0`}>
          {item.children?.map((child) => <SubmenuButton activeTitle={activeTitle} item={child} key={child.title} nested onSelectContent={onSelectContent} />)}
        </div>
      </>
    );
  }

  const isActive = activeTitle === item.title;

  return (
    <button className={`w-full text-left px-2 py-1 text-xs hover:text-primary transition-colors whitespace-nowrap flex items-center gap-1.5 rounded-md ${isActive ? "text-primary font-semibold" : nested ? "text-slate-400" : "text-slate-500"}`} onClick={() => onSelectContent(item.title)} type="button">
      <MaterialIcon className="!text-[15px]" name={item.icon} />
      <span>{item.title}</span>
    </button>
  );
}

export default function Sidebar({ activeContentTitle: routeActiveContentTitle, activeMenu, mobileMenuOpen, onClose, onReset, onSelectMenu, onUpdateContent }: SidebarProps) {
  const [aboutOpen, setAboutOpen] = useState(routeActiveContentTitle === "About" || routeActiveContentTitle.startsWith("About ") || ["Partners", "Media & Press", "Our Team", "Our Chief AI Strategist", "Careers"].includes(routeActiveContentTitle));
  const [expandedMenu, setExpandedMenu] = useState<string | null>(activeMenu);
  const [leadUser, setLeadUser] = useState<LeadUser | null>(null);
  const [checkingUser, setCheckingUser] = useState(true);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadLoading, setLeadLoading] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [activeContentTitle, setActiveContentTitle] = useState(routeActiveContentTitle);
  const visibleMenu = activeMenu || expandedMenu;

  useEffect(() => {
    setExpandedMenu(activeMenu);
  }, [activeMenu]);

  useEffect(() => {
    setActiveContentTitle(routeActiveContentTitle);
    if (routeActiveContentTitle === "About" || routeActiveContentTitle.startsWith("About ") || ["Partners", "Media & Press", "Our Team", "Our Chief AI Strategist", "Careers"].includes(routeActiveContentTitle)) {
      setAboutOpen(true);
    }
  }, [routeActiveContentTitle]);

  useEffect(() => {
    const localLead = readLeadFromCookies() || readLeadFromStorage();

    if (localLead) {
      saveLeadLocally(localLead);
      setLeadUser(localLead);
    }

    setCheckingUser(false);
  }, []);

  const handleSelectMenu = (id: string) => {
    setExpandedMenu(id);
    setActiveContentTitle("");
    onSelectMenu(id);
    scrollContentToTop();
  };

  const handleUpdateContent = (title: string) => {
    setActiveContentTitle(title);
    onUpdateContent(title);
    scrollContentToTop();
  };

  const handleStaticContent = (title: string) => {
    setActiveContentTitle(title);
    onUpdateContent(title);
    scrollContentToTop();
  };

  const handleResetView = () => {
    setActiveContentTitle("");
    setExpandedMenu(null);
    onReset();
    scrollContentToTop();
  };

  const handleLeadSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = leadName.trim();
    const email = leadEmail.trim().toLowerCase();

    if (!name || !email) {
      setLeadError("Please enter your name and email.");
      return;
    }

    setLeadLoading(true);
    setLeadError("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/lead`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email }),
      });

      const data = (await response.json()) as LeadApiResponse;

      if (!response.ok || !data.lead?.name || !data.lead?.email) {
        throw new Error(data.message || "Unable to save lead");
      }

      saveLeadLocally(data.lead);
      setLeadUser(data.lead);
      setLeadName("");
      setLeadEmail("");
    } catch {
      setLeadError("Unable to personalize right now. Please try again.");
    } finally {
      setLeadLoading(false);
    }
  };

  return (
    <>
      <div className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[45] lg:hidden ${mobileMenuOpen ? "active" : ""}`} id="mobile-menu-overlay" onClick={onClose} />
      <aside className={`fixed left-0 top-0 h-full flex flex-col bg-white/95 lg:bg-white/80 backdrop-blur-xl w-72 lg:w-64 border-r border-slate-200/50 shadow-[30px_0_60px_-15px_rgba(0,0,0,0.03)] z-[50] ${mobileMenuOpen ? "active" : ""}`} id="side-nav">
        <header className="lg:hidden flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-50">
          <button className="relative flex items-center overflow-hidden" onClick={handleResetView} type="button" aria-label="Faddal AI" style={{ height: 40, width: 150 }}>
            <img alt="Faddal AI" className="absolute inset-0" decoding="async" height={205} loading="eager" src={withPublicBasePath("/asset/logos/faddalai_logo_optimized.webp")} style={{ height: "100%", width: "100%", objectFit: "contain", objectPosition: "left center" }} width={392} />
          </button>
          <button aria-label="Close menu" className="lg:hidden w-10 h-10 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors z-50" onClick={onClose} type="button">
            <MaterialIcon className="!text-[24px]" name="close" />
          </button>
        </header>

        <div className="flex flex-col flex-1 min-h-0 px-6 pt-2 lg:pt-6">
          <div className="mb-3 hidden lg:block flex-shrink-0">
            <BrandMark onClick={handleResetView} />
          </div>
          <nav className="flex-1 overflow-y-auto overflow-x-hidden space-y-1 pb-2 pr-0.5 nav-scroll" id="main-nav">
            {menuItems.map((item) => {
              const isActive = visibleMenu === item.id;
              const isHidden = visibleMenu && !isActive;
              return (
                <div className={`menu-group ${isHidden ? "menu-hidden" : ""}`} id={`menu-${item.id}`} key={item.id}>
                  <button className={`w-full flex items-center gap-3 px-3 py-1.5 ${isActive ? "bg-slate-50 text-primary" : "text-slate-600"} hover:bg-[#5D5CFF]/5 hover:text-[#5D5CFF] transition-all duration-200 rounded-lg font-h1 text-sm tracking-tight font-semibold`} onClick={() => handleSelectMenu(item.id)} type="button">
                    <MaterialIcon className="!text-[20px]" name={item.icon} />
                    <span>{item.label}</span>
                  </button>
                  <div className={`${isActive ? "" : "submenu-hidden"} pl-8 ${item.id === "ai-training" || item.id === "ai-solutions" ? "lg:pl-2" : ""} mt-0.5 space-y-0`} id={`sub-${item.id}`}>
                    {item.submenu.map((submenuItem) => <SubmenuButton activeTitle={activeContentTitle} item={submenuItem} key={submenuItem.title} onSelectContent={handleUpdateContent} />)}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-250/60 my-2" />
        <div className="px-6">
          <div className="pr-0.5" id="menu-events-webinars">
            <button className={`w-full flex items-center gap-3 px-3 py-1.5 hover:bg-[#5D5CFF]/5 hover:text-[#5D5CFF] transition-all duration-200 rounded-lg font-h1 text-sm tracking-tight font-semibold ${activeContentTitle === "Events / Webinars" ? "bg-[#5D5CFF]/10 text-primary" : "text-slate-600"}`} onClick={() => handleStaticContent("Events / Webinars")} type="button">
              <MaterialIcon className="!text-[20px]" name="event" />
              <span>Events / Webinars</span>
            </button>
          </div>
          <div className="pr-0.5" id="menu-about">
            <button className={`w-full flex items-center gap-3 px-3 py-1.5 hover:bg-[#5D5CFF]/5 hover:text-[#5D5CFF] transition-all duration-200 rounded-lg font-h1 text-sm tracking-tight font-semibold ${activeContentTitle === "About" || staticMenuItems.find((item) => item.title === "About")?.children?.some((item) => submenuContainsTitle(item, activeContentTitle)) ? "bg-[#5D5CFF]/10 text-primary" : "text-slate-600"}`} onClick={() => {
              setActiveContentTitle("About");
              onUpdateContent("About");
              setAboutOpen((value) => !value);
              scrollContentToTop();
            }} type="button">
              <MaterialIcon className="!text-[20px]" name="info" />
              <span className="flex-1 text-left">About</span>
              <MaterialIcon className={`!text-[18px] transition-transform duration-200 ${aboutOpen ? "rotate-180" : ""}`} name="expand_more" />
            </button>
            <div className={`${aboutOpen ? "" : "submenu-hidden"} pl-8 mt-0.5 space-y-0`} id="sub-about">
              {staticMenuItems.find((item) => item.title === "About")?.children?.map((item) => <SubmenuButton activeTitle={activeContentTitle} item={item} key={item.title} onSelectContent={handleStaticContent} />)}
            </div>
          </div>
          <div className="pr-0.5" id="menu-contact">
            <button className={`w-full flex items-center gap-3 px-3 py-1.5 hover:bg-[#5D5CFF]/5 hover:text-[#5D5CFF] transition-all duration-200 rounded-lg font-h1 text-sm tracking-tight font-semibold ${activeContentTitle === "Contact" ? "bg-[#5D5CFF]/10 text-primary" : "text-slate-600"}`} onClick={() => handleStaticContent("Contact")} type="button">
              <MaterialIcon className="!text-[20px]" name="mail" />
              <span>Contact</span>
            </button>
          </div>
          <div className="pr-0.5" id="menu-support">
            <button className={`w-full flex items-center gap-3 px-3 py-1.5 hover:bg-[#5D5CFF]/5 hover:text-[#5D5CFF] transition-all duration-200 rounded-lg font-h1 text-sm tracking-tight font-semibold ${activeContentTitle === "Support" ? "bg-[#5D5CFF]/10 text-primary" : "text-slate-600"}`} onClick={() => handleStaticContent("Support")} type="button">
              <MaterialIcon className="!text-[20px]" name="support_agent" />
              <span>Support</span>
            </button>
          </div>
        </div>

        <div className="flex-shrink-0 px-6 pb-2 border-t border-slate-250/50 mt-3">
          {!checkingUser && (
            <>
              {leadUser ? (
                <div className="mt-2 mb-2 rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70 transition-opacity duration-200">
                  <p className="mt-0.5 truncate text-sm font-semibold tracking-normal text-slate-700">Hi, {leadUser.name}</p>
                  <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">Welcome back</p>
                </div>
              ) : (
                <h4 className="text-[10px] uppercase tracking-widest text-slate-400 mt-2 mb-1 px-1 whitespace-nowrap">Personalize your experience</h4>
              )}
              {!leadUser && (
                <form className="space-y-1 px-1 mb-1.5" id="lead-generation" onSubmit={handleLeadSubmit}>
                  <input id="lead_name" className="w-full bg-[#F1F5F9] border-none rounded-lg py-1 px-2 text-sm focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none" disabled={leadLoading} onChange={(event) => setLeadName(event.target.value)} placeholder="Full Name" style={{ fontSize: 11 }} type="text" value={leadName} />
                  <input id="lead_email" className="w-full bg-[#F1F5F9] border-none rounded-lg py-1 px-3 text-sm focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none" disabled={leadLoading} onChange={(event) => setLeadEmail(event.target.value)} placeholder="Email" style={{ fontSize: 11 }} type="email" value={leadEmail} />
                  {leadError && <p className="text-[10px] leading-tight text-red-500">{leadError}</p>}
                  <button className="w-full bg-primary-container text-white font-bold py-1.5 rounded-lg text-xs tracking-wider uppercase hover:shadow-lg transition-all active:scale-95 disabled:opacity-60 disabled:active:scale-100" disabled={leadLoading} style={{ fontSize: 11 }} type="submit">
                    {leadLoading ? "SAVING..." : "SUBMIT"}
                  </button>
                </form>
              )}
            </>
          )}
          <SocialIcons />
        </div>
      </aside>
    </>
  );
}
