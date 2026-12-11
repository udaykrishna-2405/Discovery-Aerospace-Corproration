"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// Parts is added in phase 3.
const NAV = [
  { href: "/commercial-aviation", label: "Commercial Aviation" },
  { href: "/space-systems", label: "Space Systems" },
  { href: "/consult-with-us", label: "Consult With Us" },
  { href: "/suppliers", label: "Suppliers" },
];

export function TopBar() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-black/85 text-white backdrop-blur-md transition-transform duration-300 ${hidden && !open ? "-translate-y-full" : ""}`}
    >
      <div className="flex h-18 items-center gap-10 px-6 sm:px-12 lg:px-24">
        <Link href="/" className="mr-auto shrink-0" aria-label="Discovery Aerospace Corporation, home">
          <img src="/brand/logo-flat-reversed.svg" alt="" width={74} height={55} />
        </Link>
        <nav aria-label="Main" className="hidden gap-7 xl:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={pathname === n.href ? "page" : undefined}
              className="font-display text-xs font-semibold tracking-[0.14em] whitespace-nowrap text-silver uppercase underline-offset-[10px] transition-colors hover:text-white aria-[current=page]:text-white aria-[current=page]:underline aria-[current=page]:decoration-crimson-bright aria-[current=page]:decoration-2"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/contact" className="btn-solid px-5 py-3.5 max-sm:hidden">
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
        <nav id="mobile-nav" aria-label="Main" className="flex flex-col gap-6 border-t border-white/10 px-6 py-8 sm:px-12 xl:hidden">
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
