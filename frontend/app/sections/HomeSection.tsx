"use client";

import { useCallback, useState } from "react";
import Header from "../components/Header";
import ServiceDropdown from "../components/ServiceDropdown";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import MainContent from "../components/MainContent";
import useResponsiveBodyOverflow from "../hooks/useResponsiveBodyOverflow";

export default function HomeSection() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState("");

  useResponsiveBodyOverflow(mobileMenuOpen, setMobileMenuOpen);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((open) => !open);
  }, []);

  const updateContent = useCallback((title: string) => {
    setActivePage(title);

    if (window.innerWidth < 1024) {
      setMobileMenuOpen(false);
    }
  }, []);

  const selectMenu = useCallback((id: string) => {
    if (!id) return;
    setActiveMenu(id);
    setActivePage("");

    if (window.innerWidth < 1024) {
      setMobileMenuOpen(true);
    }
  }, []);

  const resetView = useCallback(() => {
    setActiveMenu(null);
    setActivePage("");
    setMobileMenuOpen(false);
  }, []);

  return (
    <>
      <Header activeMenu={activeMenu} mobileMenuOpen={mobileMenuOpen} onMenuToggle={toggleMobileMenu} onReset={resetView} onSelectMenu={selectMenu} />
      <Sidebar activeMenu={activeMenu} mobileMenuOpen={mobileMenuOpen} onClose={toggleMobileMenu} onReset={resetView} onSelectMenu={selectMenu} onUpdateContent={updateContent} />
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
