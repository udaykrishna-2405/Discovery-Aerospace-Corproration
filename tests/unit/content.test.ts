import { describe, expect, it } from "vitest";
import { merge } from "@/sanity/content";

describe("merge (Sanity over built-in content)", () => {
  const base = {
    hero: { headline: "Default", imageUrl: "/images/a" },
    missions: [
      { headline: "One", imageUrl: "/images/one" },
      { headline: "Two", imageUrl: "/images/two" },
    ],
  };

  it("keeps built-in photos where the editor left the photo empty", () => {
    const out = merge(base, { hero: { headline: "Edited", imageUrl: null }, missions: [{ headline: "First", imageUrl: null }, { headline: "Second", imageUrl: "https://cdn.sanity.io/x.jpg" }] });
    expect(out.hero).toEqual({ headline: "Edited", imageUrl: "/images/a" });
    expect(out.missions).toEqual([
      { headline: "First", imageUrl: "/images/one" },
      { headline: "Second", imageUrl: "https://cdn.sanity.io/x.jpg" },
    ]);
  });

  it("lets the editor shorten a list", () => {
    expect(merge(base, { missions: [{ headline: "Only" }] }).missions).toEqual([{ headline: "Only", imageUrl: "/images/one" }]);
  });
});
