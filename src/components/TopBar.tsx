"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { slug } from "@/lib/slug";

// Parts is added in phase 3.
const NAV = [
  { href: "/commercial-aviation", label: "Commercial Aviation" },
  { href: "/space-systems", label: "Space Systems" },
  { href: "/consult-with-us", label: "Consult With Us" },
  { href: "/suppliers", label: "Suppliers" },
];

export type ServiceGroup = { label: string; href: string; items: string[] };

const NAV_LINK = "font-display text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-silver-light uppercase transition-colors hover:text-white";

/** Opens the capability panel named in the URL hash (e.g. /space-systems#product-and-mission-assurance). */
function openPanelFromHash() {
  const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (el instanceof HTMLDetailsElement) el.open = true;
}

export function TopBar({ services }: { services: ServiceGroup[] }) {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      setHidden(window.scrollY > lastY && window.scrollY > 80);
      lastY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(openPanelFromHash, [pathname]);

  // Close the Services menu on Escape or a click outside it.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        menuRef.current?.querySelector("button")?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [menu]);

  const pick = () => {
    setMenu(false);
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-crimson text-white transition-transform duration-300 ${hidden && !open && !menu ? "-translate-y-full" : ""}`}
    >
      <div className="flex h-20 items-center gap-10 px-6 sm:px-12 lg:px-24">
        <Link href="/" className="mr-auto shrink-0" aria-label="Discovery Aerospace Corporation, home">
          {/* Brand rule: the website uses the logo on its crimson background, so it sits straight on the crimson bar. */}
          <img src="/brand/logo-flat-reversed.svg" alt="" width={92} height={68} />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 xl:flex">
          <div ref={menuRef} className="relative">
            <button type="button" className={`${NAV_LINK} flex items-center gap-2`} aria-expanded={menu} aria-controls="services-menu" onClick={() => setMenu((m) => !m)}>
              Services
              <svg aria-hidden="true" viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${menu ? "rotate-180" : ""}`}>
                <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            {menu ? (
              <div id="services-menu" className="absolute top-full -left-8 mt-6 grid w-[44rem] grid-cols-2 gap-10 border border-white/10 bg-black p-8">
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
        </nav>
        <Link href="/contact" className="btn border-white bg-white px-5 py-3.5 text-crimson hover:bg-transparent hover:text-white max-sm:hidden">
          Contact
        </Link>
        <button
          type="button"
          className="label xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" aria-label="Main" className="flex max-h-[calc(100svh-4.5rem)] flex-col gap-6 overflow-y-auto border-t border-white/10 px-6 py-8 sm:px-12 xl:hidden">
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
          {[...NAV, { href: "/contact", label: "Contact" }].map((n) => (
            <Link key={n.href} href={n.href} className="label" onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
