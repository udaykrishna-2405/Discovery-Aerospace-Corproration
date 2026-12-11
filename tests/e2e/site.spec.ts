import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { FORMS, type Field, type FormId } from "../../src/forms/definitions";
import { VALID } from "../unit/fixtures";

const PAGES = ["/", "/commercial-aviation", "/space-systems", "/consult-with-us", "/suppliers", "/contact", "/privacy"];
const COMPANY = "Discovery Aerospace Corporation Limited";
const REGISTRATION = "Registered in England and Wales (Company No. 17607099)";

test.describe("pages", () => {
  for (const path of PAGES) {
    test(`${path} loads with the legal footer, security headers and no serious accessibility issues`, async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      const h = res!.headers();
      expect(h["content-security-policy"]).toMatch(/'nonce-[^']+'/);
      expect(h["content-security-policy"]).not.toContain("unsafe-inline");
      expect(h["strict-transport-security"]).toContain("max-age=63072000");
      expect(h["x-content-type-options"]).toBe("nosniff");
      await expect(page.locator("footer")).toContainText(COMPANY);
      await expect(page.locator("footer")).toContainText(REGISTRATION);
      await expect(page.locator("footer").getByRole("link", { name: "Privacy Policy" })).toBeVisible();

      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const serious = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      expect(errors, "no console errors (e.g. CSP violations)").toEqual([]);
    });
  }

  test("supplier names are never shown on the public suppliers page", async ({ page }) => {
    await page.goto("/suppliers");
    await expect(page.locator("main")).not.toContainText(VALID.supplier.legal_name as string);
  });
});

/** Fills one form from the shared valid answers, stepping through every step, and sends it. */
async function submit(page: Page, path: string, id: FormId) {
  await page.goto(path);
  // Close the cookie notice so it never covers a button.
  await page.getByRole("button", { name: "OK" }).click();
  const form = page.locator("form").filter({ has: page.locator(`[id^="f-${id}-"]`) });
  const values = VALID[id];
  const def = FORMS[id];

  for (const [i, step] of def.steps.entries()) {
    for (const f of step.fields) await fill(form, f, values);
    if (i < def.steps.length - 1) await form.getByRole("button", { name: "Next" }).click();
  }
  // Turnstile's test key passes automatically once its widget has loaded.
  await expect(form.locator('input[name="cf-turnstile-response"]')).not.toHaveValue("", { timeout: 30_000 });
  await form.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("heading", { name: "Thank you" })).toBeVisible({ timeout: 30_000 });
}

async function fill(form: ReturnType<Page["locator"]>, f: Field, values: Record<string, string | string[]>) {
  const v = values[f.name];
  const el = form.locator(`[name="${f.name}"]`);
  switch (f.kind) {
    case "hidden":
      return;
    case "file": {
      const pdf = { name: `${f.name}.pdf`, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%e2e\n") };
      const jpg = { name: "photo.jpg", mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0x4a, 0x46, 0xff, 0xda, 0, 2, 1, 0xff, 0xd9]) };
      return el.setInputFiles(f.accept === "image" ? jpg : pdf);
    }
    case "checkbox":
      if (v === "on") await el.check();
      return;
    case "multiselect":
      for (const x of (v as string[]) ?? []) await form.locator(`[name="${f.name}"][value="${x}"]`).check();
      return;
    case "select":
      if (v !== undefined) await el.selectOption(v as string);
      return;
    default:
      if (v !== undefined) await el.fill(v as string);
  }
}

test.describe("forms", () => {
  test("client component RFQ (aviation page)", ({ page }) => submit(page, "/commercial-aviation", "rfq"));
  test("space enquiry", ({ page }) => submit(page, "/space-systems", "space"));
  test("consultant registration", ({ page }) => submit(page, "/consult-with-us", "consultant"));
  test("become a supplier", ({ page }) => submit(page, "/suppliers", "supplier"));
  test("offer a part", ({ page }) => submit(page, "/suppliers", "partOffer"));
  test("general contact", ({ page }) => submit(page, "/contact", "contact"));

  test("shows errors instead of sending an incomplete form", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "OK" }).click();
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator("#f-contact-msg")).toHaveText("Please check the highlighted fields.");
    await expect(page.locator('[name="email"][aria-invalid="true"]')).toBeVisible();
  });

  test("the form endpoint refuses cross-site posts", async ({ request, baseURL }) => {
    const res = await request.post(`${baseURL}/api/forms/contact`, { headers: { origin: "https://evil.example" }, multipart: { name: "x" } });
    expect(res.status()).toBe(403);
  });
});

test("the Services menu opens the chosen capability panel", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Services" }).click();
  await page.getByRole("link", { name: "Product & Mission Assurance" }).click();
  await expect(page).toHaveURL(/\/space-systems#product-and-mission-assurance$/);
  await expect(page.locator("details#product-and-mission-assurance")).toHaveAttribute("open", "");
  await page.getByRole("button", { name: "Services" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#services-menu")).toHaveCount(0);
});

test("the Connect menu offers consult, supply and partner", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Connect" }).click();
  await expect(page.locator("#connect-menu a")).toHaveCount(3);
  await page.locator("#connect-menu").getByRole("link", { name: /Supply With Us/ }).click();
  await expect(page).toHaveURL(/\/suppliers$/);
});
