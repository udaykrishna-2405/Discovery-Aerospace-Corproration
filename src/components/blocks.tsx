import Link from "next/link";
import { StarField } from "./StarField";
import { slug } from "@/lib/slug";
import type { Card, Hero as HeroContent, Panel, Teaser } from "@/content/defaults";

// Built-in photos are pre-sized WebP files (/images/name-960.webp ...); Sanity photos are resized by its CDN.
const WIDTHS = [960, 1600, 2400];
const sized = (url: string, w: number) => (url.startsWith("/") ? `${url}-${w}.webp` : `${url}?w=${w}&auto=format`);
const srcSet = (url: string) => WIDTHS.map((w) => `${sized(url, w)} ${w}w`).join(", ");

/** Full-bleed dark banner: photo or muted video from Sanity, black until one is uploaded. */
export function Hero({
  hero,
  children,
  logo,
  short,
}: {
  hero: HeroContent;
  children?: React.ReactNode;
  logo?: boolean;
  short?: boolean;
}) {
  return (
    <section
      data-hero
      className={`gutter relative isolate flex flex-col justify-end overflow-hidden bg-black pt-36 pb-20 text-white sm:pb-24 ${short ? "min-h-[70svh]" : "min-h-svh"}`}
    >
      {hero.videoUrl ? (
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-75"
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
          className="absolute inset-0 -z-10 h-full w-full animate-drift object-cover opacity-75"
          src={sized(hero.imageUrl, 1600)}
          srcSet={srcSet(hero.imageUrl)}
          sizes="100vw"
          alt={hero.imageAlt ?? ""}
          fetchPriority="high"
        />
      ) : null}
      {/* Keeps the white headline readable over bright parts of any photo. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/40 to-black/10" />
      <StarField />
      {/* Brand rule: the website always shows the crimson logo, on white (the white logo is for documents). */}
      {logo ? (
        <span className="mb-10 inline-block self-start bg-white px-5 py-4 sm:px-6 sm:py-5">
          <img src="/brand/logo-glossy.svg" alt="" width={240} height={177} className="w-28 sm:w-40" fetchPriority="high" />
        </span>
      ) : null}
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
  const bg = tone === "light" ? "bg-night" : tone === "band" ? "bg-crimson text-white" : "bg-black";
  return (
    <section id={id} aria-labelledby={labelledBy} data-band={tone === "band" ? "" : undefined} data-vehicle={rocket ? "rocket" : undefined} className={`gutter border-t border-white/10 py-24 sm:py-36 ${bg} ${className}`}>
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

/** Home page panel: headline, one line and a link, with a photo beside it on wide screens. */
export function TeaserBlock({ teaser, href, id }: { teaser: Teaser; href: string; id: string }) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        {/* Half-width column: one size down so the longest word fits beside the photo. */}
        <Headline id={id} size="text-[clamp(1.875rem,3.6vw,3.5rem)]">{teaser.headline}</Headline>
        <p className="mt-6 max-w-[34ch] text-xl text-muted">{teaser.line}</p>
        <Link href={href} className="text-link mt-8 inline-block">
          {teaser.linkLabel}
        </Link>
      </div>
      {teaser.imageUrl ? (
        <Link href={href} tabIndex={-1} aria-hidden="true" className="group block overflow-hidden">
        <img data-parallax
          src={sized(teaser.imageUrl, 960)}
          srcSet={srcSet(teaser.imageUrl)}
          sizes="(min-width: 1024px) 45vw, 100vw"
          alt={teaser.imageAlt ?? ""}
          loading="lazy"
          width={1600}
          height={1067}
          className="aspect-[3/2] h-auto w-full scale-110 object-cover opacity-90 transition-opacity duration-500 group-hover:opacity-100"
        />
        </Link>
      ) : null}
    </div>
  );
}

export function ContactBand({ headline, line, linkLabel }: { headline: string; line: string; linkLabel: string }) {
  return (
    <Section id="contact-band" tone="band" labelledBy="contact-band-title">
      <Headline id="contact-band-title">{headline}</Headline>
      <p className="mt-5 text-lg">{line}</p>
      <Link href="/contact" className="btn mt-10 text-white hover:bg-white hover:text-crimson">
        {linkLabel}
      </Link>
    </Section>
  );
}
