import Link from "next/link";
import { StarField } from "./StarField";
import { slug } from "@/lib/slug";
import { CONNECT } from "@/content/connect";
import { FLAME, PLANE, ROCKET } from "@/lib/craft";
import type { Card, Hero as HeroContent, Panel, Teaser } from "@/content/defaults";

// Built-in photos are pre-sized WebP files (/images/name-960.webp ...); Sanity photos are resized by its CDN.
const WIDTHS = [960, 1600, 2400];
const sized = (url: string, w: number) => (url.startsWith("/") ? `${url}-${w}.webp` : `${url}?w=${w}&auto=format`);
const srcSet = (url: string) => WIDTHS.map((w) => `${sized(url, w)} ${w}w`).join(", ");

/** Which craft flies the flight path over a section: red plane, white rocket or white plane. */
export type Vehicle = "red" | "rocket" | "plane";

/** Full-bleed dark banner: photo or muted video from Sanity, black until one is uploaded. */
export function Hero({
  hero,
  children,
  short,
}: {
  hero: HeroContent;
  children?: React.ReactNode;
  short?: boolean;
}) {
  return (
    <section
      data-hero
      className={`gutter relative isolate flex flex-col justify-end overflow-hidden bg-black pt-36 pb-20 text-white sm:pb-24 ${short ? "min-h-[70svh]" : "min-h-svh"}`}
    >
      {hero.videoUrl ? (
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55"
          src={hero.videoUrl}
          poster={hero.imageUrl ? sized(hero.imageUrl, 1600) : undefined}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      ) : hero.imageUrl ? (
        <img
          className="absolute inset-0 -z-10 h-full w-full animate-drift object-cover opacity-55"
          src={sized(hero.imageUrl, 1600)}
          srcSet={srcSet(hero.imageUrl)}
          sizes="100vw"
          alt={hero.imageAlt ?? ""}
          fetchPriority="high"
        />
      ) : null}
      {/* Keeps the white headline readable over bright parts of any photo. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/55 to-black/25" />
      <StarField />
      <h1
        data-split
        // Long headlines step down a size so they stay within a few lines.
        className={hero.headline.length > 24 ? "max-w-[22ch] text-[clamp(2rem,4.8vw,4.25rem)]" : "max-w-[14ch] text-[clamp(2.5rem,7vw,6.25rem)]"}
      >{hero.headline}</h1>
      {hero.subline ? <p className="mt-8 max-w-[40ch] text-lg text-silver-light sm:text-xl">{hero.subline}</p> : null}
      {children}
    </section>
  );
}

/** One idea per screen. `tone` alternates white / silver-light; `band` is the crimson band. */
export function Section({
  id,
  tone = "white",
  className = "",
  children,
  labelledBy,
  rocket,
}: {
  id?: string;
  rocket?: boolean; // the flight-path plane becomes a rocket from here down (space content)
  tone?: "white" | "light" | "band";
  className?: string;
  children: React.ReactNode;
  labelledBy?: string;
}) {
  // The crimson band fades in from the page and out into the footer, so it has no hard edges.
  const bg = tone === "light" ? "border-t border-white/10 bg-night" : tone === "band" ? "bg-linear-to-b from-black via-nebula-deep to-black text-white" : "border-t border-white/10 bg-black";
  return (
    <section id={id} aria-labelledby={labelledBy} data-band={tone === "band" ? "" : undefined} data-vehicle={rocket ? "rocket" : undefined} className={`gutter py-24 sm:py-36 ${bg} ${className}`}>
      <div data-reveal>{children}</div>
    </section>
  );
}

export function Headline({ id, children, size = "text-[clamp(2rem,4.8vw,4.25rem)]" }: { id?: string; children: React.ReactNode; size?: string }) {
  return (
    <h2 id={id} data-split className={`max-w-[16ch] ${size}`}>
      {children}
    </h2>
  );
}

/** Capabilities: title + one sentence, details one click away (native <details>, no script). */
export function Panels({ panels }: { panels: Panel[] }) {
  return (
    <div className="mt-16 max-w-4xl">
      {panels.map((p) => (
        <details key={p.title} id={slug(p.title)} className="group scroll-mt-28 border-t border-white/12 py-8 transition-colors last:border-b hover:border-white/40">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-8 [&::-webkit-details-marker]:hidden">
            <div>
              <h3 className="text-base transition-colors group-hover:text-silver sm:text-lg">{p.title}</h3>
              <p className="mt-3 max-w-[60ch] text-muted">{p.summary}</p>
            </div>
            <span aria-hidden="true" className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center border border-white/25 text-xl leading-none text-white transition-[transform,background-color,color] group-hover:bg-white group-hover:text-black group-open:rotate-45">
              +
            </span>
          </summary>
          {p.detail.length ? (
            <ul className="mt-6 max-w-[60ch] list-disc space-y-2 pl-5 text-silver-light marker:text-crimson-bright">
              {p.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          ) : null}
        </details>
      ))}
    </div>
  );
}

export function CardList({ cards, numbered }: { cards: Card[]; numbered?: boolean }) {
  const List = numbered ? "ol" : "ul";
  return (
    <List className="mt-12 grid max-w-5xl gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c, i) => (
        <li key={c.title}>
          {numbered ? <span className="label text-muted">Step {i + 1}</span> : null}
          <p className="mt-2 font-display text-lg font-semibold text-white">{c.title}</p>
          {c.text ? <p className="mt-2 text-muted">{c.text}</p> : null}
        </li>
      ))}
    </List>
  );
}

/**
 * Home page panel: the whole photo, edge to edge and never cropped, with the text over its lower left
 * on wide screens (dark only behind the text) and below it on phones.
 */
export function TeaserBlock({ teaser, href, id, vehicle }: { teaser: Teaser; href: string; id: string; vehicle?: Vehicle }) {
  return (
    <section aria-labelledby={id} data-vehicle={vehicle} className="relative isolate bg-black">
      {teaser.imageUrl ? (
        <>
          <img
            src={sized(teaser.imageUrl, 1600)}
            srcSet={srcSet(teaser.imageUrl)}
            sizes="100vw"
            alt={teaser.imageAlt ?? ""}
            loading="lazy"
            width={1600}
            height={900}
            className="block h-auto w-full"
          />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-black/90 via-black/50 to-transparent max-md:hidden" />
        </>
      ) : null}
      <div className="gutter py-12 md:absolute md:inset-x-0 md:bottom-0 md:pb-20">
        <Headline id={id} size="text-[clamp(1.75rem,3.2vw,3rem)]">{teaser.headline}</Headline>
        <p className="mt-4 max-w-[38ch] text-lg text-silver-light">{teaser.line}</p>
        <Link href={href} className="btn-red mt-8">
          {teaser.linkLabel}
        </Link>
      </div>
    </section>
  );
}

/** Home: who the company is, from the brief only. */
export function About({ about }: { about: { headline: string; text: string; facts: string[] } }) {
  return (
    <section aria-labelledby="about" data-vehicle="plane" className="gutter py-28 sm:py-40">
      <Headline id="about" size="text-[clamp(2rem,4vw,3.75rem)]">{about.headline}</Headline>
      <SectorFlip />
      <p className="mt-8 max-w-[60ch] text-xl leading-relaxed text-silver-light">{about.text}</p>
      <ul className="mt-14 grid max-w-5xl border-t border-white/10 sm:grid-cols-3 sm:divide-x sm:divide-white/10">
        {about.facts.map((f) => (
          <li key={f} className="py-6 text-muted sm:px-8 sm:first:pl-0">
            {f}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * "Across Aviation / Space Systems": a level plane, then a level rocket, flies through the middle of the word
 * and the word changes behind it as it passes. Pure CSS, one 8s loop.
 * With motion turned off it reads "Across Aviation and Space Systems".
 */
function SectorFlip() {
  return (
    <p className="font-display mt-8 flex flex-wrap items-baseline gap-x-4 text-[clamp(1.25rem,2.4vw,2rem)] font-bold tracking-[0.06em] uppercase">
      <span className="text-muted">Across</span>
      <span className="sr-only">Aviation and Space Systems</span>
      <span className="text-white motion-safe:hidden">Aviation and Space Systems</span>
      <span aria-hidden="true" className="relative inline-grid motion-reduce:hidden">
        <span className="[grid-area:1/1] animate-word-aviation text-signal">Aviation</span>
        <span className="[grid-area:1/1] animate-word-space text-white">Space Systems</span>
        <Craft path={PLANE} className="animate-cross-plane text-signal" trail="bg-linear-to-r from-transparent to-white/70" double />
        <Craft path={ROCKET} flame className="animate-cross-rocket text-white" trail="bg-linear-to-r from-transparent via-silver/30 to-silver/80" />
      </span>
    </p>
  );
}

/** A craft pointing right, centred on the wipe edge, with its exhaust trailing to the left. */
function Craft({ path, className, trail, double, flame }: { path: string; className: string; trail: string; double?: boolean; flame?: boolean }) {
  return (
    <span className={`absolute top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 opacity-0 ${className}`}>
      {double ? (
        <>
          <span className={`absolute top-[38%] right-1/2 h-px w-24 ${trail}`} />
          <span className={`absolute top-[62%] right-1/2 h-px w-24 ${trail}`} />
        </>
      ) : (
        <span className={`absolute top-1/2 right-1/2 h-2 w-28 -translate-y-1/2 rounded-full blur-[2px] ${trail}`} />
      )}
      <svg viewBox="0 0 24 24" className="relative h-full w-full rotate-90">
        <path fill="currentColor" fillRule="evenodd" d={path} />
        {flame ? <path d={FLAME} className="fill-nebula" /> : null}
      </svg>
    </span>
  );
}

/** Home closer: the three ways to work with Discovery, in the site's red-to-black. */
export function Closer({ headline }: { headline: string }) {
  return (
    <section id="closer" aria-labelledby="closer-title" className="gutter bg-linear-to-b from-black via-nebula-deep/80 to-black py-28 sm:py-40">
      <Headline id="closer-title">{headline}</Headline>
      <ul className="mt-14 grid border-t border-white/15 md:grid-cols-3 md:divide-x md:divide-white/15">
        {CONNECT.map((c) => (
          <li key={c.label} className="md:px-8 md:first:pl-0">
            <Link href={c.href} className="group block py-8">
              <span className="label block text-white">{c.label}</span>
              <span className="mt-3 block max-w-[30ch] text-silver-light">{c.line}</span>
              <span aria-hidden="true" className="mt-6 inline-block h-px w-10 bg-white/50 transition-[width] duration-300 group-hover:w-20" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
