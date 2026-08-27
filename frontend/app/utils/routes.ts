export type RouteState = {
  activeMenu: string | null;
  activePage: string;
};

export const menuRoutes: Record<string, string> = {
  "ai-insights": "/ai-insights",
  "ai-training": "/ai-training",
  "ai-solutions": "/ai-solutions",
  "faddal-lab": "/faddal-ai-lab",
};

export const pageRoutes: Record<string, string> = {
  "AI Research": "/ai-insights/ai-research",
  "AI Tools": "/ai-insights/ai-tools",
  "AI Resources": "/ai-insights/ai-resources",
  "AI News": "/ai-insights/ai-news",
  "AI Community": "/ai-insights/ai-community",
  Industries: "/ai-insights/industries",
  "Case Studies": "/ai-insights/case-studies",
  "Blog / Insights": "/ai-insights/blog-insights",
  "Prompt Engineering": "/ai-training/prompt-engineering",
  "AI Automation & Workflows": "/ai-training/ai-automation-workflows",
  "Generative AI": "/ai-training/generative-ai",
  "AI for Professionals": "/ai-training/ai-for-professionals",
  "AI for Business Growth": "/ai-training/ai-for-business-growth",
  "AI Careers & Freelancing": "/ai-training/ai-careers-freelancing",
  "Enterprise AI Training": "/ai-training/enterprise-ai-training",
  "AI for Government Institutions": "/ai-training/ai-for-government-institutions",
  "AI Strategy & Consulting": "/ai-solutions/ai-strategy-consulting",
  "Custom AI Development": "/ai-solutions/custom-ai-development",
  "Generative AI Solutions": "/ai-solutions/generative-ai-solutions",
  "AI Automation Solutions": "/ai-solutions/ai-automation-solutions",
  "AI Chatbots & Assistants": "/ai-solutions/ai-chatbots-assistants",
  "AI Analytics & Intelligence": "/ai-solutions/ai-analytics-intelligence",
  "AI Integration Services": "/ai-solutions/ai-integration-services",
  "Solutions by Industry": "/ai-solutions/solutions-by-industry",
  "AI Opportunity Scanner": "/faddal-ai-lab/ai-opportunity-scanner",
  "AI Prompt Generator": "/faddal-ai-lab/ai-prompt-generator",
  "AI Automation Finder": "/faddal-ai-lab/ai-automation-finder",
  "AI Tool Recommender": "/faddal-ai-lab/ai-tool-recommender",
  "Events / Webinars": "/events",
  About: "/about",
  "About FaddalAI": "/about/about-faddal-ai",
  Partners: "/about/partners",
  "Media & Press": "/about/media-press",
  "Our Team": "/about/our-team",
  "Our Chief AI Strategist": "/about/our-team/our-chief-ai-strategist",
  Careers: "/about/careers",
  Contact: "/contact",
  Support: "/support",
};

const routeStates: Record<string, RouteState> = {
  "/": { activeMenu: null, activePage: "" },
  ...Object.fromEntries(Object.entries(menuRoutes).map(([activeMenu, path]) => [path, { activeMenu, activePage: "" }])),
  ...Object.fromEntries(
    Object.entries(pageRoutes).map(([activePage, path]) => {
      const activeMenu = Object.entries(menuRoutes).find(([, menuPath]) => path.startsWith(`${menuPath}/`))?.[0] || null;
      return [path, { activeMenu, activePage }];
    }),
  ),
  "/about": { activeMenu: null, activePage: "" },
};

export const routablePaths = Object.keys(routeStates).filter((path) => path !== "/");

export function getRouteState(pathname: string): RouteState {
  const withoutBasePath = pathname === "/faddalai" ? "/" : pathname.replace(/^\/faddalai(?=\/)/, "");
  const normalizedPath = withoutBasePath.length > 1 ? withoutBasePath.replace(/\/$/, "") : withoutBasePath;
  return routeStates[normalizedPath] || routeStates["/"];
}
