"use client";

import RawHtmlSection from "../sections/RawHtmlSection";
import { generatedSectionHtml } from "../sections/content/generatedSections";

type GeneratedPageContentProps = {
  activePage: string;
};

export default function GeneratedPageContent({ activePage }: GeneratedPageContentProps) {
  const html = generatedSectionHtml[activePage];
  return html ? <RawHtmlSection html={html} /> : null;
}
