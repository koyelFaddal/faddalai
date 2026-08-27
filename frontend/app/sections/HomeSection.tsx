"use client";

import { useCallback, useEffect, useState } from "react";
import Header from "../components/Header";
import ServiceDropdown from "../components/ServiceDropdown";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import MainContent from "../components/MainContent";
import useResponsiveBodyOverflow from "../hooks/useResponsiveBodyOverflow";
import { getRouteState, menuRoutes, pageRoutes } from "../utils/routes";

type HomeSectionProps = {
  initialActiveMenu?: string | null;
  initialActivePage?: string;
};

const routeWithCurrentBasePath = (route: string) =>
  window.location.pathname === "/faddalai" || window.location.pathname.startsWith("/faddalai/")
    ? `/faddalai${route === "/" ? "" : route}`
    : route;

export default function HomeSection({ initialActiveMenu = null, initialActivePage = "" }: HomeSectionProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(initialActiveMenu);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState(initialActivePage);

  useEffect(() => {
    setActiveMenu(initialActiveMenu);
    setActivePage(initialActivePage);
  }, [initialActiveMenu, initialActivePage]);

  useEffect(() => {
    const handleHistoryNavigation = (event: PopStateEvent) => {
      const route = getRouteState(window.location.pathname);
      const historyState = event.state as { faddalActiveMenu?: string | null; faddalActivePage?: string } | null;
      setActiveMenu(historyState?.faddalActiveMenu !== undefined ? historyState.faddalActiveMenu : route.activeMenu);
      setActivePage(historyState?.faddalActivePage !== undefined ? historyState.faddalActivePage : route.activePage === "About" ? "" : route.activePage);
      setMobileMenuOpen(false);
    };

    window.addEventListener("popstate", handleHistoryNavigation);
    return () => window.removeEventListener("popstate", handleHistoryNavigation);
  }, []);

  useResponsiveBodyOverflow(mobileMenuOpen, setMobileMenuOpen);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((open) => !open);
  }, []);

  const updateContent = useCallback((title: string) => {
    setActivePage(title === "About" ? "" : title);
    const route = pageRoutes[title];
    if (route) window.history.pushState({ faddalActiveMenu: activeMenu, faddalActivePage: title === "About" ? "" : title }, "", routeWithCurrentBasePath(route));

    if (window.innerWidth < 1024) {
      setMobileMenuOpen(false);
    }
  }, [activeMenu]);

  const selectMenu = useCallback((id: string) => {
    if (!id) return;
    setActiveMenu(id);
    setActivePage("");
    const route = menuRoutes[id];
    if (route) window.history.pushState({ faddalActiveMenu: id, faddalActivePage: "" }, "", routeWithCurrentBasePath(route));

    if (window.innerWidth < 1024) {
      setMobileMenuOpen(true);
    }
  }, []);

  const resetView = useCallback(() => {
    setActiveMenu(null);
    setActivePage("");
    setMobileMenuOpen(false);
    window.history.pushState({ faddalActiveMenu: null, faddalActivePage: "" }, "", routeWithCurrentBasePath("/"));
  }, []);

  return (
    <>
      <Header activeMenu={activeMenu} mobileMenuOpen={mobileMenuOpen} onMenuToggle={toggleMobileMenu} onReset={resetView} onSelectMenu={selectMenu} />
      <Sidebar activeContentTitle={activePage} activeMenu={activeMenu} mobileMenuOpen={mobileMenuOpen} onClose={toggleMobileMenu} onReset={resetView} onSelectMenu={selectMenu} onUpdateContent={updateContent} />
      <main className="lg:ml-64 flex-1 relative flex flex-col min-h-[calc(100vh-64px)] lg:h-screen">
        <div className="p-6 lg:px-8 lg:py-4 flex items-start z-10 shrink-0">
          <ServiceDropdown activeMenu={activeMenu} onSelect={selectMenu} visible={Boolean(activeMenu)} />
        </div>
        <MainContent activePage={activePage} serviceDropdownVisible={Boolean(activeMenu)} onSelectMenu={selectMenu} />
        <div className="fixed lg:absolute top-1/4 right-0 w-64 lg:w-96 h-64 lg:h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
        <div className="fixed lg:absolute bottom-0 left-0 w-48 lg:w-64 h-48 lg:h-64 bg-surface-variant/10 rounded-full blur-3xl -z-10" />
      </main>
      <Footer />
    </>
  );
}
