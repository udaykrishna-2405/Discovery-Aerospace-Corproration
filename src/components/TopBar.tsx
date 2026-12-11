"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { slug } from "@/lib/slug";

// Parts is added in phase 3.
const NAV = [
  { href: "/commercial-aviation", label: "Aviation" },
  { href: "/space-systems", label: "Space Systems" },
];

// TODO(content): Partner With Us goes to Contact until it has its own page and form.
const CONNECT = [
  { href: "/consult-with-us", label: "Consult With Us", line: "Join our global network of aviation and space specialists." },
  { href: "/suppliers", label: "Supply With Us", line: "Offer aircraft, helicopter and space components as a supplier." },
  { href: "/contact", label: "Partner With Us", line: "Talk to us about working together on aviation or space projects." },
];

type Menu = "services" | "connect" | null;

export type ServiceGroup = { label: string; href: string; items: string[] };

const NAV_LINK = "font-display text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-silver-light uppercase transition-colors hover:text-white";

/** Opens the capability panel named in the URL hash (e.g. /space-systems#product-and-mission-assurance). */
function openPanelFromHash() {
  const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (el instanceof HTMLDetailsElement) el.open = true;
}

export function TopBar({ services }: { services: ServiceGroup[] }) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      setHidden(window.scrollY > lastY && window.scrollY > 80);
      setScrolled(window.scrollY > 40);
      lastY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(openPanelFromHash, [pathname]);

  // Close an open menu on Escape (focus back on its button) or on a click outside the nav.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        document.querySelector<HTMLElement>(`[aria-controls="${menu}-menu"]`)?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [menu]);

  const pick = () => {
    setMenu(null);
    setOpen(false);
    setTimeout(openPanelFromHash, 50); // same-page links don't change the pathname
  };

  const serviceLinks = (g: ServiceGroup, className: string) =>
    g.items.map((item) => (
      <li key={item}>
        <Link href={`${g.href}#${slug(item)}`} className={className} onClick={pick}>
          {item}
        </Link>
      </li>
    ));

  const chevron = (up: boolean) => (
    <svg aria-hidden="true" viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${up ? "rotate-180" : ""}`}>
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
  const menuButton = (id: Exclude<Menu, null>, label: string) => (
    <button type="button" className={`${NAV_LINK} flex items-center gap-2`} aria-expanded={menu === id} aria-controls={`${id}-menu`} onClick={() => setMenu((m) => (m === id ? null : id))}>
      {label}
      {chevron(menu === id)}
    </button>
  );
  const PANEL = "absolute top-full mt-7 border border-white/10 bg-black/95 backdrop-blur-md";

  return (
    <header
      // Clear over the banner photo; a dark glass bar once the page scrolls or a menu is open.
      className={`fixed inset-x-0 top-0 z-40 text-white transition-[transform,background-color] duration-300 ${scrolled || open || menu ? "bg-black/80 backdrop-blur-md" : ""} ${hidden && !open && !menu ? "-translate-y-full" : ""}`}
    >
      <div className="flex h-18 items-center gap-12 px-6 sm:px-12 lg:px-24">
        {/* Brand rule: the website shows the logo on its own crimson ground, here as a tab hanging from the top edge. */}
        <Link href="/" className="shrink-0 self-start bg-crimson px-3.5 pt-4 pb-3 focus-visible:outline-1 focus-visible:outline-white/60" aria-label="Discovery Aerospace Corporation, home">
          <img src="/brand/logo-flat-reversed.svg" alt="" width={68} height={50} />
        </Link>
        <nav ref={navRef} aria-label="Main" className="mr-auto hidden items-center gap-8 lg:flex">
          <div className="relative">
            {menuButton("services", "Services")}
            {menu === "services" ? (
              <div id="services-menu" className={`${PANEL} -left-8 grid w-[44rem] grid-cols-2 gap-10 p-8`}>
                {services.map((g) => (
                  <div key={g.href}>
                    <Link href={g.href} className="label text-white" onClick={pick}>
                      {g.label}
                    </Link>
                    <ul className="mt-4 space-y-1 border-t border-white/10 pt-4">
                      {serviceLinks(g, "block py-1.5 text-sm leading-snug text-muted transition-colors hover:text-white")}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={pathname === n.href ? "page" : undefined}
              className={`${NAV_LINK} underline-offset-[10px] aria-[current=page]:text-white aria-[current=page]:underline aria-[current=page]:decoration-white aria-[current=page]:decoration-2`}
            >
              {n.label}
            </Link>
          ))}
          <div className="relative">
            {menuButton("connect", "Connect")}
            {menu === "connect" ? (
              <div id="connect-menu" className={`${PANEL} -left-8 grid w-[46rem] grid-cols-3 divide-x divide-white/10 py-8`}>
                {CONNECT.map((c) => (
                  <Link key={c.label} href={c.href} onClick={pick} className="group px-8 transition-colors hover:bg-white/[0.03]">
                    <span className="label block text-white">{c.label}</span>
                    <span className="mt-3 block text-sm leading-snug text-muted transition-colors group-hover:text-silver-light">{c.line}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </nav>
        <button
          type="button"
          className="label ml-auto lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" aria-label="Main" className="flex max-h-[calc(100svh-5rem)] flex-col gap-6 overflow-y-auto border-t border-white/10 px-6 py-8 sm:px-12 lg:hidden">
          <details className="group">
            <summary className="label flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
              Services
              <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-open:rotate-180">
                <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </summary>
            {services.map((g) => (
              <div key={g.href} className="mt-5 border-l border-white/15 pl-4">
                <p className="label text-muted">{g.label}</p>
                <ul className="mt-2">{serviceLinks(g, "block py-2 text-sm text-silver-light")}</ul>
              </div>
            ))}
          </details>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="label" onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          <details className="group">
            <summary className="label flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
              Connect
              <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-open:rotate-180">
                <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </summary>
            <ul className="mt-4 divide-y divide-white/10 border-l border-white/15 pl-4">
              {CONNECT.map((c) => (
                <li key={c.label}>
                  <Link href={c.href} onClick={pick} className="block py-3">
                    <span className="label block">{c.label}</span>
                    <span className="mt-1 block text-sm text-muted">{c.line}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </nav>
      ) : null}
    </header>
  );
}
