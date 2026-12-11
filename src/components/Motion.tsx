"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Rocket and its exhaust, drawn on the same 24×24 grid as the plane so one can turn into the other.
const ROCKET = "M12 1c2.3 2 3.4 5 3.4 8.6v5.2l2.3 2.5V20l-3.5-1.7H9.8L6.3 20v-2.7l2.3-2.5V9.6C8.6 6 9.7 3 12 1zm0 6.2a1.4 1.4 0 100 2.8 1.4 1.4 0 000-2.8z";
const FLAME = "M10.2 19.2h3.6L12 23.6z";
const PLANE = "M12 1.5c.8 0 1.3 1 1.3 2.2v5.6l8.2 4.9v2l-8.2-2.5v4.6l2.4 1.8v1.6L12 20.8l-3.7.9v-1.6l2.4-1.8v-4.6l-8.2 2.5v-2l8.2-4.9V3.7c0-1.2.5-2.2 1.3-2.2z";

const TRAIL = 240; // px of trail behind the craft
const STEPS = 24;

/** Trail segments behind the craft: two thin contrails for a plane, one widening smoke plume for a rocket. Both fade out. */
function trail(route: SVGPathElement, at: number, rocket: boolean) {
  const pts: DOMPoint[] = [];
  for (let i = 0; i <= STEPS; i++) pts.push(route.getPointAtLength(Math.max(0, at - (i * TRAIL) / STEPS)));
  let out = "";
  for (let i = 1; i <= STEPS; i++) {
    const a = pts[i - 1], b = pts[i], fade = 1 - i / STEPS;
    if (rocket) {
      out += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#e6e6ee" stroke-linecap="round" stroke-width="${3 + i * 0.45}" stroke-opacity="${(0.5 * fade).toFixed(3)}"/>`;
    } else {
      // Offset each point sideways along the path's normal, one line per wing engine.
      const dx = a.x - b.x, dy = a.y - b.y, n = Math.hypot(dx, dy) || 1, ox = (-dy / n) * 6, oy = (dx / n) * 6;
      for (const s of [1, -1]) {
        out += `<line x1="${a.x + s * ox}" y1="${a.y + s * oy}" x2="${b.x + s * ox}" y2="${b.y + s * oy}" stroke="#ffffff" stroke-linecap="round" stroke-width="1.6" stroke-opacity="${(0.6 * fade).toFixed(3)}"/>`;
      }
    }
  }
  return out;
}

/**
 * Section fade-and-rise on entry, plus the scroll-linked flight path:
 * desktop flies down the right margin to the Home closer, phones fly once across the hero.
 * The craft follows the section it is over (red plane, white rocket, white plane) and leaves a fading trail.
 * Nothing moves under prefers-reduced-motion, and the plane is off when `planeEnabled` is false.
 */
export function Motion({ planeEnabled }: { planeEnabled: boolean }) {
  const pathname = usePathname();
  const trackRef = useRef<SVGSVGElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGGElement>(null);
  const planeRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      for (const el of gsap.utils.toArray<HTMLElement>("[data-reveal]")) {
        gsap.from(el, { y: 28, opacity: 0, duration: 0.9, ease: "power2.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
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
          // clearProps: a leftover transform keeps the words on their own layer, which renders them softer.
          yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08, clearProps: "transform",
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
    const track = trackRef.current, route = routeRef.current, plane = planeRef.current, smoke = trailRef.current;
    if (!planeEnabled || !track || !route || !plane || !smoke) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    let len = 0, start = 0, end = 1;

    const layout = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      const stop = document.querySelector<HTMLElement>("#closer") ?? document.querySelector("footer");
      if (!stop) return;
      if (desktop.matches) {
        // Down the right margin, gently weaving, ending in the middle of the closer.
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

    const move = () => {
      if (!len) return;
      const t = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
      const p = route.getPointAtLength(t * len), q = route.getPointAtLength(Math.min(len, t * len + 1));
      const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
      const left = parseFloat(track.style.left) || 0;
      plane.style.transform = `translate(${left + p.x - 20}px, ${p.y - 20}px) rotate(${angle}deg)`;
      // The craft matches the last marked section it has reached; sector pages have one craft throughout.
      let vehicle = pathname === "/space-systems" ? "rocket" : pathname === "/commercial-aviation" || pathname === "/" ? "red" : "plane";
      for (const el of document.querySelectorAll<HTMLElement>("main [data-vehicle]")) if (p.y >= el.offsetTop - 200) vehicle = el.dataset.vehicle!;
      plane.dataset.vehicle = vehicle;
      smoke.innerHTML = trail(route, t * len, vehicle === "rocket");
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
        {/* The route itself is invisible; only the fading trail behind the craft is drawn. */}
        <path ref={routeRef} fill="none" stroke="none" />
        <g ref={trailRef} />
      </svg>
      <svg ref={planeRef} aria-hidden="true" viewBox="0 0 24 24" data-vehicle="red" className="group pointer-events-none absolute top-0 left-0 z-10 hidden h-10 w-10 text-white data-[vehicle=red]:text-nebula">
        {/* The two shapes cross-fade and scale through each other when the vehicle changes. */}
        <path fill="currentColor" d={PLANE} className="origin-center transition-[opacity,scale] duration-700 [transform-box:fill-box] group-data-[vehicle=rocket]:scale-50 group-data-[vehicle=rocket]:opacity-0" />
        <g className="origin-center scale-50 opacity-0 transition-[opacity,scale] duration-700 [transform-box:fill-box] group-data-[vehicle=rocket]:scale-100 group-data-[vehicle=rocket]:opacity-100">
          <path fill="currentColor" fillRule="evenodd" d={ROCKET} />
          <path d={FLAME} className="animate-pulse fill-crimson-bright" />
        </g>
      </svg>
    </>
  );
}
