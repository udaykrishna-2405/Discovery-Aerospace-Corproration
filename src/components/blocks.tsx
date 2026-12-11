import Link from "next/link";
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
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70"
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
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70"
          src={sized(hero.imageUrl, 1600)}
          srcSet={srcSet(hero.imageUrl)}
          sizes="100vw"
          alt={hero.imageAlt ?? ""}
          fetchPriority="high"
        />
      ) : null}
      {/* Keeps the white headline readable over bright parts of any photo. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/35 to-black/10" />
      {logo ? <img src="/brand/logo-glossy.svg" alt="" width={240} height={177} className="mb-10 w-40 sm:w-60" fetchPriority="high" /> : null}
      <h1 className="max-w-[18ch] text-[clamp(2rem,6vw,4.5rem)]">{hero.headline}</h1>
      {hero.subline ? <p className="mt-6 max-w-[40ch] text-lg text-white/85">{hero.subline}</p> : null}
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
}: {
  id?: string;
  tone?: "white" | "light" | "band";
  className?: string;
  children: React.ReactNode;
  labelledBy?: string;
}) {
  const bg = tone === "light" ? "bg-silver-light" : tone === "band" ? "bg-crimson text-white" : "bg-white";
  return (
    <section id={id} aria-labelledby={labelledBy} data-band={tone === "band" ? "" : undefined} className={`gutter py-24 sm:py-32 ${bg} ${className}`}>
      <div data-reveal>{children}</div>
    </section>
  );
}

export function Headline({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="max-w-[20ch] text-[clamp(1.75rem,4vw,3rem)]">
      {children}
    </h2>
  );
}

/** Capabilities: title + one sentence, details one click away (native <details>, no script). */
export function Panels({ panels }: { panels: Panel[] }) {
  return (
    <div className="mt-16 max-w-4xl">
      {panels.map((p) => (
        <details key={p.title} className="group border-t border-silver py-8 last:border-b">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-8 [&::-webkit-details-marker]:hidden">
            <div>
              <h3 className="text-base sm:text-lg">{p.title}</h3>
              <p className="mt-3 max-w-[60ch] text-ink">{p.summary}</p>
            </div>
            <span aria-hidden="true" className="mt-1 text-2xl leading-none text-crimson transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          {p.detail.length ? (
            <ul className="mt-6 max-w-[60ch] list-disc space-y-2 pl-5 text-ink">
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
          {numbered ? <span className="label text-crimson">Step {i + 1}</span> : null}
          <p className="mt-2 font-display text-lg font-semibold">{c.title}</p>
          {c.text ? <p className="mt-2 text-ink">{c.text}</p> : null}
        </li>
      ))}
    </List>
  );
}

/** Home page panel: headline, one line and a link, with a photo beside it on wide screens. */
export function TeaserBlock({ teaser, href, id }: { teaser: Teaser; href: string; id: string }) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <Headline id={id}>{teaser.headline}</Headline>
        <p className="mt-5 max-w-[34ch] text-xl">{teaser.line}</p>
        <Link href={href} className="text-link mt-8 inline-block">
          {teaser.linkLabel}
        </Link>
      </div>
      {teaser.imageUrl ? (
        <img
          src={sized(teaser.imageUrl, 960)}
          srcSet={srcSet(teaser.imageUrl)}
          sizes="(min-width: 1024px) 45vw, 100vw"
          alt={teaser.imageAlt ?? ""}
          loading="lazy"
          width={1600}
          height={1067}
          className="aspect-[3/2] h-auto w-full object-cover"
        />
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
