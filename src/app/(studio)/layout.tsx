import { headers } from "next/headers";
import "../globals.css";

// Separate root layout: the Studio has its own full-screen UI, no site header or footer.
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await headers(); // per-request render, so the Studio page gets the CSP nonce too
  return (
    <html lang="en-GB">
      <body className="m-0">{children}</body>
    </html>
  );
}
