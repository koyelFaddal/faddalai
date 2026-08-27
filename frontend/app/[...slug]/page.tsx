import HomeSection from "../sections/HomeSection";
import { getRouteState, routablePaths } from "../utils/routes";

export function generateStaticParams() {
  return routablePaths.map((path) => ({ slug: path.slice(1).split("/") }));
}

export default function RoutePage({ params }: { params: { slug: string[] } }) {
  const route = getRouteState(`/${params.slug.join("/")}`);
  return <HomeSection initialActiveMenu={route.activeMenu} initialActivePage={route.activePage} />;
}
