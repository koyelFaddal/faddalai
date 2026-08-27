import type { Metadata } from "next";
import HomeSection from "../sections/HomeSection";
import { getRouteState, routablePaths } from "../utils/routes";

export function generateStaticParams() {
  return routablePaths.map((path) => ({ slug: path.slice(1).split("/") }));
}

export function generateMetadata({ params }: { params: { slug: string[] } }): Metadata {
  const pathname = `/${params.slug.join("/")}`;
  const route = getRouteState(pathname);
  const title = route.activePage || "Faddal AI";
  const description = route.activePage
    ? `Explore ${route.activePage} from Faddal AI for practical AI solutions, training, research, and implementation guidance.`
    : "Explore AI solutions, AI training, research, resources, and practical guidance from Faddal AI.";

  return {
    title,
    description,
    alternates: { canonical: `${pathname}/` },
    openGraph: {
      title: `${title} | Faddal AI`,
      description,
      type: "website",
      url: `${pathname}/`,
    },
  };
}

export default function RoutePage({ params }: { params: { slug: string[] } }) {
  const route = getRouteState(`/${params.slug.join("/")}`);
  return <HomeSection initialActiveMenu={route.activeMenu} initialActivePage={route.activePage} />;
}
