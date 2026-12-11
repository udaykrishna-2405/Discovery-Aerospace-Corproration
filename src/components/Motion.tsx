"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PLANE = "M12 1.5c.8 0 1.3 1 1.3 2.2v5.6l8.2 4.9v2l-8.2-2.5v4.6l2.4 1.8v1.6L12 20.8l-3.7.9v-1.6l2.4-1.8v-4.6l-8.2 2.5v-2l8.2-4.9V3.7c0-1.2.5-2.2 1.3-2.2z";

/**
 * Section fade-and-rise on entry, plus the scroll-linked flight-path plane:
 * desktop flies down the right margin to the crimson Contact band, phones fly once across the hero.
 * Nothing moves under prefers-reduced-motion, and the plane is off when `planeEnabled` is false.
 */
export function Motion({ planeEnabled }: { planeEnabled: boolean }) {
  const pathname = usePathname();
  const trackRef = useRef<SVGSVGElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      for (const el of gsap.utils.toArray<HTMLElement>("[data-reveal]")) {
        gsap.from(el, { y: 28, opacity: 0, duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      }
      // Big headlines rise in word by word from behind a mask.
      for (const h of gsap.utils.toArray<HTMLElement>("[data-split]")) {
        if (!h.dataset.done) {
          h.dataset.done = "1";
          const words = (h.textContent ?? "").split(/\s+/).filter(Boolean);
          h.setAttribute("aria-label", h.textContent ?? "");
          h.replaceChildren(...words.flatMap((w, i): Node[] => {
            const mask = document.createElement("span");
            mask.className = "inline-block overflow-hidden pb-[0.08em] align-bottom";
            mask.setAttribute("aria-hidden", "true");
            const inner = document.createElement("span");
            inner.className = "inline-block";
            inner.textContent = w;
            mask.appendChild(inner);
            return i ? [document.createTextNode(" "), mask] : [mask];
          }));
        }
        gsap.from(h.querySelectorAll(":scope > span > span"), {
          yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08,
          scrollTrigger: { trigger: h, start: "top 90%", once: true },
        });
      }
      // Photos drift slower than the page as it scrolls.
      for (const img of gsap.utils.toArray<HTMLElement>("[data-parallax]")) {
        gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      }
    });
    return () => mm.revert();
  }, [pathname]);

  useEffect(() => {
    const track = trackRef.current, route = routeRef.current, plane = planeRef.current;
    if (!planeEnabled || !track || !route || !plane) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    let len = 0, start = 0, end = 1;

    const layout = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      const stop = document.querySelector<HTMLElement>("#contact-band") ?? document.querySelector("footer");
      if (!stop) return;
      if (desktop.matches) {
        // Down the right margin, gently weaving, ending in the middle of the Contact band.
        const w = 96, x = w / 2, top = 120, bottom = stop.offsetTop + stop.offsetHeight / 2;
        let d = `M ${x} ${top}`;
        for (let y = top, i = 0; y < bottom; y += 640, i++) {
          const y2 = Math.min(y + 640, bottom), s = i % 2 ? -26 : 26;
          d += ` C ${x + s} ${y + 210}, ${x - s} ${y2 - 210}, ${x} ${y2}`;
        }
        track.setAttribute("viewBox", `0 0 ${w} ${bottom}`);
        track.setAttribute("width", String(w));
        track.setAttribute("height", String(bottom));
        track.style.left = `${document.documentElement.clientWidth - w}px`;
        route.setAttribute("d", d);
        start = 0;
        end = Math.max(1, bottom - window.innerHeight / 2);
      } else {
        // Phones: one short flight across the bottom of the hero.
        const h = hero?.offsetHeight ?? window.innerHeight, w = document.documentElement.clientWidth, y = h - 48;
        track.setAttribute("viewBox", `0 0 ${w} ${h}`);
        track.setAttribute("width", String(w));
        track.setAttribute("height", String(h));
        track.style.left = "0px";
        route.setAttribute("d", `M -40 ${y} Q ${w / 2} ${y - 90} ${w + 40} ${y - 30}`);
        start = 0;
        end = Math.max(1, h * 0.8);
      }
      len = route.getTotalLength();
      move();
    };

    const bands = () => Array.from(document.querySelectorAll<HTMLElement>("[data-band]"));
    const move = () => {
      if (!len) return;
      const t = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
      const p = route.getPointAtLength(t * len), q = route.getPointAtLength(Math.min(len, t * len + 1));
      const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
      const left = parseFloat(track.style.left) || 0;
      plane.style.transform = `translate(${left + p.x - 20}px, ${p.y - 20}px) rotate(${angle}deg)`;
      const onBand = bands().some((b) => p.y >= b.offsetTop && p.y <= b.offsetTop + b.offsetHeight);
      plane.classList.toggle("text-white", onBand);
      plane.classList.toggle("text-silver", !onBand);
    };

    const run = () => {
      const on = !reduce.matches;
      track.classList.toggle("hidden", !on);
      plane.classList.toggle("hidden", !on);
      if (on) layout();
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(document.body);
    window.addEventListener("scroll", move, { passive: true });
    reduce.addEventListener("change", run);
    desktop.addEventListener("change", run);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", move);
      reduce.removeEventListener("change", run);
      desktop.removeEventListener("change", run);
    };
  }, [planeEnabled, pathname]);

  if (!planeEnabled) return null;
  return (
    <>
      <svg ref={trackRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 hidden">
        <path ref={routeRef} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 8" strokeLinecap="round" className="text-white/25" />
      </svg>
      <svg ref={planeRef} aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute top-0 left-0 z-10 hidden h-10 w-10 text-silver">
        <path fill="currentColor" d={PLANE} />
      </svg>
    </>
  );
}
