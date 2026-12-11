import type { Metadata } from "next";
import { SectorPage } from "@/components/SectorPage";
import { MISSION } from "@/content/defaults";
import { getContent } from "@/sanity/content";

export const metadata: Metadata = { title: "Commercial Aviation", description: MISSION.aviation.slice(0, 155) };

export default async function Page() {
  return <SectorPage page={await getContent("aviationPage")} form="rfq" hidden={{ source: "aviation" }} />;
}
