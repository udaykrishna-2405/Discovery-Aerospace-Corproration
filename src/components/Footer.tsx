import Link from "next/link";

// Fixed legal wording from the brief: kept in code so it can't be edited by accident.
export const LEGAL_LINE =
  "© 2026 Discovery Aerospace Corporation Limited. Registered in England and Wales (Company No. 17607099).";

export function Footer() {
  return (
    <footer className="gutter flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-white/10 bg-black py-12 text-sm text-muted">
      <span className="bg-white px-3 py-2">
        <img src="/brand/logo-glossy.svg" alt="Discovery Aerospace Corporation" width={81} height={60} />
      </span>
      <p className="mr-auto max-w-[60ch]">{LEGAL_LINE}</p>
      <nav aria-label="Legal" className="flex gap-8">
        <Link href="/contact" className="underline underline-offset-4">
          Contact
        </Link>
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy
        </Link>
      </nav>
    </footer>
  );
}
