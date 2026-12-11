import Link from "next/link";

// Fixed legal wording from the brief: kept in code so it can't be edited by accident.
export const COMPANY_NAME = "Discovery Aerospace Corporation Limited";
export const REGISTRATION = "Registered in England and Wales (Company No. 17607099)";

const LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/contact", label: "Contact" },
  { href: "/suppliers", label: "Suppliers" },
];

export function Footer() {
  return (
    // No band or rule: the footer fades out of the page into a deeper black, like the end of the scroll.
    <footer className="gutter bg-linear-to-b from-transparent to-black/80 pt-32 pb-12 text-sm text-muted">
      <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
        <p className="mr-auto leading-relaxed">
          {COMPANY_NAME}
          <br />
          {REGISTRATION}
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-10 gap-y-3">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="label text-[0.75rem] text-silver-light transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
