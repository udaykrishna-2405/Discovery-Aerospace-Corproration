"use client";
import { useEffect, useRef, useState } from "react";
import { FLAME, PLANE, ROCKET } from "@/lib/craft";

// One 12s loop: the plane flies one lap around the company name, then the rocket flies one.
// The sector word below the name swaps at the same moments (word-aviation / word-space in globals.css).
const LOOP = "12s";
const PLANE_LAP = { points: "0;1;1", times: "0;0.5;1", show: "1;1;0;0", showTimes: "0;0.49;0.5;1" };
const ROCKET_LAP = { points: "0;0;1", times: "0;0.5;1", show: "0;0;1;1", showTimes: "0;0.5;0.51;1" };

/** A tilted ellipse around the parent block, flown anticlockwise (down the left, up the right), like the client's sketch. */
function orbit(w: number, h: number) {
  const cx = w * 0.5, cy = h * 0.55, rx = w * 0.62, ry = h * 0.78, rot = (-22 * Math.PI) / 180;
  const pts: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const a = 0.35 - (i / 96) * Math.PI * 2; // start low on the right, beside the sector word
    const x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push(`${(cx + x * Math.cos(rot) - y * Math.sin(rot)).toFixed(1)} ${(cy + x * Math.sin(rot) + y * Math.cos(rot)).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}

/** Shows its parent only during this craft's lap. */
const Show = ({ lap }: { lap: typeof PLANE_LAP }) => (
  <animate attributeName="opacity" values={lap.show} keyTimes={lap.showTimes} dur={LOOP} repeatCount="indefinite" />
);

/** The trail behind a craft: a dash that ends at the craft and moves with it. */
function Dash({ len, length, lap, ...line }: { len: number; length: number; lap: typeof PLANE_LAP } & React.SVGProps<SVGPathElement>) {
  const offsets = lap === PLANE_LAP ? `${len};${len - length};${len - length}` : `${len};${len};${len - length}`;
  return (
    <use href="#orbit-path" fill="none" strokeLinecap="round" strokeDasharray={`${len} ${length}`} {...(line as object)}>
      <animate attributeName="stroke-dashoffset" values={offsets} keyTimes={lap.times} dur={LOOP} repeatCount="indefinite" />
    </use>
  );
}

function Craft({ path, lap, flame, className }: { path: string; lap: typeof PLANE_LAP; flame?: boolean; className: string }) {
  return (
    <g opacity="0" className={className}>
      <Show lap={lap} />
      <animateMotion dur={LOOP} repeatCount="indefinite" rotate="auto" keyPoints={lap.points} keyTimes={lap.times} calcMode="linear">
        <mpath href="#orbit-path" />
      </animateMotion>
      {/* Shapes point up; turn them to face along the path and centre them on it. */}
      <g transform="rotate(90) translate(-16 -16) scale(1.333)">
        <path fill="currentColor" fillRule="evenodd" d={path} />
        {flame ? <path d={FLAME} className="fill-amber-300" /> : null}
      </g>
    </g>
  );
}

export function Orbit() {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number; length: number } | null>(null);

  useEffect(() => {
    const box = ref.current?.parentElement;
    if (!box) return;
    const measure = () => {
      const w = box.offsetWidth, h = box.offsetHeight;
      const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
      probe.setAttribute("d", orbit(w, h));
      setSize({ w, h, length: probe.getTotalLength() });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  return (
    <svg ref={ref} aria-hidden="true" width={size?.w ?? 0} height={size?.h ?? 0} className="pointer-events-none absolute top-0 left-0 overflow-visible motion-reduce:hidden">
      {size ? (
        <>
          <defs>
            <path id="orbit-path" d={orbit(size.w, size.h)} />
            {/* Cuts the middle out of the plane's smoke so it reads as two contrails. */}
            <mask id="contrail-gap" maskUnits="userSpaceOnUse" x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3}>
              <rect x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3} fill="white" />
              <Dash len={260} length={size.length} lap={PLANE_LAP} stroke="black" strokeWidth={3} />
            </mask>
          </defs>
          {/* Plane: double white smoke, thicker and stronger near the plane. */}
          <g mask="url(#contrail-gap)" opacity="0">
            <Show lap={PLANE_LAP} />
            <Dash len={260} length={size.length} lap={PLANE_LAP} stroke="white" strokeOpacity={0.18} strokeWidth={9} />
            <Dash len={150} length={size.length} lap={PLANE_LAP} stroke="white" strokeOpacity={0.25} strokeWidth={8} />
            <Dash len={70} length={size.length} lap={PLANE_LAP} stroke="white" strokeOpacity={0.35} strokeWidth={7} />
          </g>
          {/* Rocket: one fire trail, yellow at the nozzle, red, then fading. */}
          <g opacity="0">
            <Show lap={ROCKET_LAP} />
            <Dash len={200} length={size.length} lap={ROCKET_LAP} stroke="#ef3348" strokeOpacity={0.25} strokeWidth={6} />
            <Dash len={90} length={size.length} lap={ROCKET_LAP} stroke="#ff6b35" strokeOpacity={0.6} strokeWidth={5} />
            <Dash len={34} length={size.length} lap={ROCKET_LAP} stroke="#ffd166" strokeOpacity={0.95} strokeWidth={4} />
          </g>
          <Craft path={PLANE} lap={PLANE_LAP} className="text-signal" />
          <Craft path={ROCKET} lap={ROCKET_LAP} flame className="text-white" />
        </>
      ) : null}
    </svg>
  );
}
