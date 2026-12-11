import { describe, expect, it } from "vitest";
import { buildCsp, isStudioPath, newNonce, securityHeaders } from "@/lib/security";
import { checkFile, stripImageMetadata, UploadError } from "@/server/files";
import { RATE_LIMIT, sameOrigin, underRateLimit } from "@/server/guards";
import { confirmation, notification } from "@/server/mail";
import { fakeD1 } from "./fake-d1";
import { JPEG_WITH_EXIF, PDF } from "./fixtures";

describe("content security policy", () => {
  const csp = buildCsp("abc123", "/");
  it("uses the nonce and never unsafe-inline or unsafe-eval on the site", () => {
    expect(csp).toContain("'nonce-abc123'");
    expect(csp).not.toContain("unsafe-inline");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });
  it("only relaxes styles for the Studio, never for /admin/ops", () => {
    expect(isStudioPath("/admin")).toBe(true);
    expect(isStudioPath("/admin/structure")).toBe(true);
    expect(isStudioPath("/admin/ops/consultants")).toBe(false);
    expect(isStudioPath("/administrator")).toBe(false);
    expect(buildCsp("n", "/admin/ops")).not.toContain("unsafe-inline");
    expect(buildCsp("n", "/admin")).not.toContain("unsafe-eval");
  });
  it("sets the required headers", () => {
    const h = securityHeaders(csp);
    expect(h["Strict-Transport-Security"]).toBe("max-age=63072000; includeSubDomains; preload");
    expect(h["X-Content-Type-Options"]).toBe("nosniff");
    expect(h["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["Permissions-Policy"]).toMatch(/camera=\(\).*microphone=\(\).*geolocation=\(\)/);
    expect(h["Cross-Origin-Opener-Policy"]).toBe("same-origin");
  });
  it("makes a different nonce each time", () => {
    expect(newNonce()).not.toBe(newNonce());
  });
});

describe("CSRF origin check", () => {
  const site = "https://discoveryaerospace.aero";
  const req = (headers: Record<string, string>) => new Request(`${site}/api/forms/contact`, { method: "POST", headers });
  it("allows same-origin posts", () => {
    expect(sameOrigin(req({ origin: site, "sec-fetch-site": "same-origin" }), site)).toBe(true);
  });
  it("allows a preview host when Origin matches the Host header", () => {
    expect(sameOrigin(req({ origin: "https://pr-1.example.workers.dev", host: "pr-1.example.workers.dev" }), site)).toBe(true);
    expect(sameOrigin(req({ origin: "https://evil.example", host: "pr-1.example.workers.dev" }), site)).toBe(false);
  });
  it("refuses other origins, missing origin and cross-site fetches", () => {
    expect(sameOrigin(req({ origin: "https://evil.example" }), site)).toBe(false);
    expect(sameOrigin(req({}), site)).toBe(false);
    expect(sameOrigin(req({ origin: site, "sec-fetch-site": "cross-site" }), site)).toBe(false);
  });
});

describe("rate limit", () => {
  it(`allows ${RATE_LIMIT.max} submissions per 10 minutes per IP, then refuses`, async () => {
    const { d1, sql } = fakeD1();
    const t = Date.UTC(2026, 11, 11, 10, 0, 0);
    for (let i = 0; i < RATE_LIMIT.max; i++) expect(await underRateLimit(d1, "1.2.3.4", "salt", t)).toBe(true);
    expect(await underRateLimit(d1, "1.2.3.4", "salt", t)).toBe(false);
    expect(await underRateLimit(d1, "5.6.7.8", "salt", t)).toBe(true);
    expect(await underRateLimit(d1, "1.2.3.4", "salt", t + 600_000)).toBe(true);
    // The raw IP is never stored.
    expect(JSON.stringify(sql.prepare("SELECT * FROM rate_limits").all())).not.toContain("1.2.3.4");
  });
});

describe("uploads", () => {
  const file = (bytes: Uint8Array, name: string) => new File([bytes as BlobPart], name);
  it("accepts a real PDF", async () => {
    expect((await checkFile(file(PDF, "cv.pdf"), "doc")).contentType).toBe("application/pdf");
  });
  it("refuses a file whose contents don't match its extension", async () => {
    await expect(checkFile(file(new TextEncoder().encode("<script>"), "cv.pdf"), "doc")).rejects.toBeInstanceOf(UploadError);
    await expect(checkFile(file(PDF, "cv.exe"), "doc")).rejects.toBeInstanceOf(UploadError);
    await expect(checkFile(file(PDF, "photo.jpg"), "image")).rejects.toBeInstanceOf(UploadError);
  });
  it("refuses a ZIP that is not a Word document", async () => {
    await expect(checkFile(file(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]), "a.docx"), "doc")).rejects.toBeInstanceOf(UploadError);
  });
  it("refuses files over 5 MB", async () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 1);
    big.set(PDF);
    await expect(checkFile(file(big, "big.pdf"), "doc")).rejects.toThrow("5 MB");
  });
  it("strips EXIF and comments from JPEG photos", () => {
    const out = stripImageMetadata(JPEG_WITH_EXIF);
    const text = String.fromCharCode(...out);
    expect(text).not.toContain("Exif");
    expect(out.length).toBe(JPEG_WITH_EXIF.length - 10 - 6);
    expect([out[0], out[1], out[out.length - 2], out[out.length - 1]]).toEqual([0xff, 0xd8, 0xff, 0xd9]);
  });
  it("strips text chunks from PNG photos", () => {
    const chunk = (type: string, data: number[]) => [0, 0, 0, data.length, ...[...type].map((c) => c.charCodeAt(0)), ...data, 0, 0, 0, 0];
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunk("IHDR", [1, 2]), ...chunk("tEXt", [65, 66]), ...chunk("IEND", [])]);
    const out = stripImageMetadata(png);
    expect(String.fromCharCode(...out)).not.toContain("tEXt");
    expect(out.length).toBe(png.length - 14);
  });
});

describe("emails", () => {
  const env = { NOTIFY_EMAIL: "info@discoveryaerospace.aero", SITE_URL: "https://discoveryaerospace.aero" } as CloudflareEnv;
  it("notification has the tag, the reference and no personal data", () => {
    const m = notification(env, "[RFQ]", "Client component RFQ", "AB12CD34");
    expect(m.to).toBe("info@discoveryaerospace.aero");
    expect(m.subject.startsWith("[RFQ]")).toBe(true);
    expect(m.text).toContain("AB12CD34");
    expect(m.text).toContain("/admin/ops");
  });
  it("confirmation goes to the submitter", () => {
    expect(confirmation(env, "a@example.com", "Space enquiry", "X").to).toBe("a@example.com");
  });
});
