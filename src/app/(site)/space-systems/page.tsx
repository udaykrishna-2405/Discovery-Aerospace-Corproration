import type { Metadata } from "next";
import { SectorPage } from "@/components/SectorPage";
import { MISSION } from "@/content/defaults";
import { getContent } from "@/sanity/content";

export const metadata: Metadata = { title: "Space Systems", description: MISSION.space.slice(0, 155) };

export default async function Page() {
  return <SectorPage page={await getContent("spacePage")} form="space" />;
}
