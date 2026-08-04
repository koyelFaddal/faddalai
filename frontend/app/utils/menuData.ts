export type MenuItem = {
  id: string;
  icon: string;
  label: string;
  submenu: SubMenuItem[];
};

export type SubMenuItem = {
  title: string;
  icon: string;
  children?: SubMenuItem[];
};

export const menuItems: MenuItem[] = [
  {
    id: "ai-insights",
    icon: "lightbulb",
    label: "AI Insights",
    submenu: [
      { title: "AI Research", icon: "biotech" },
      { title: "AI Tools", icon: "build" },
      { title: "AI Resources", icon: "folder_open" },
      { title: "AI News", icon: "newspaper" },
      { title: "AI Community", icon: "groups" },
      { title: "Industries", icon: "domain" },
      { title: "Case Studies", icon: "analytics" },
      { title: "Blog / Insights", icon: "edit_note" },
    ],
  },
  {
    id: "ai-training",
    icon: "school",
    label: "AI Training",
    submenu: [
      { title: "Prompt Engineering", icon: "psychology" },
      { title: "AI Automation & Workflows", icon: "hub" },
      { title: "Generative AI", icon: "auto_awesome" },
      { title: "AI for Professionals", icon: "badge" },
      { title: "AI for Business Growth", icon: "trending_up" },
      { title: "AI Careers & Freelancing", icon: "work" },
      { title: "Enterprise AI Training", icon: "apartment" },
      { title: "AI for Government Institutions", icon: "account_balance" },
    ],
  },
  {
    id: "ai-solutions",
    icon: "construction",
    label: "AI Solutions",
    submenu: [
      { title: "AI Strategy & Consulting", icon: "lightbulb_circle" },
      { title: "Custom AI Development", icon: "code" },
      { title: "Generative AI Solutions", icon: "magic_button" },
      { title: "AI Automation Solutions", icon: "settings_suggest" },
      { title: "AI Chatbots & Assistants", icon: "smart_toy" },
      { title: "AI Analytics & Intelligence", icon: "insights" },
      { title: "AI Integration Services", icon: "device_hub" },
      { title: "Solutions by Industry", icon: "business_center" },
    ],
  },
  {
    id: "faddal-lab",
    icon: "science",
    label: "Faddal AI Lab",
    submenu: [
      { title: "AI Opportunity Scanner", icon: "radar" },
      { title: "AI Prompt Generator", icon: "edit_square" },
      { title: "AI Automation Finder", icon: "search" },
      { title: "AI Tool Recommender", icon: "recommend" },
    ],
  },
];

export const staticMenuItems: SubMenuItem[] = [
  { title: "Events / Webinars", icon: "event" },
  {
    title: "About",
    icon: "info",
    children: [
      { title: "About FaddalAI", icon: "info" },
      { title: "Partners", icon: "handshake" },
      { title: "Media & Press", icon: "campaign" },
      {
        title: "Our Team",
        icon: "groups",
        children: [{ title: "Our Chief AI Strategist", icon: "person" }],
      },
      { title: "Careers", icon: "badge" },
    ],
  },
  { title: "Contact", icon: "mail" },
];

export function getExploreTitle(id: string) {
  return `Explore ${id
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")}`;
}
