"use client";

import { Dispatch, SetStateAction, useEffect } from "react";

export default function useResponsiveBodyOverflow(
  mobileMenuOpen: boolean,
  setMobileMenuOpen: Dispatch<SetStateAction<boolean>>,
) {
  useEffect(() => {
    function applyBodyOverflow() {
      if (window.innerWidth >= 1024) {
        document.body.style.overflow = "hidden";
        setMobileMenuOpen(false);
      } else if (mobileMenuOpen) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "auto";
      }
    }

    applyBodyOverflow();
    window.addEventListener("resize", applyBodyOverflow);

    return () => {
      window.removeEventListener("resize", applyBodyOverflow);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);
}
