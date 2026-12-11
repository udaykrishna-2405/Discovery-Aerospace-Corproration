import { NextResponse } from "next/server";
import { FORMS, HONEYPOT, allFields, type FormId } from "@/forms/definitions";
import { buildSchema, fieldErrors, formDataToObject } from "@/forms/schemas";
import { getContent } from "@/sanity/content";
import { cfEnv } from "@/server/env";
import { checkFile, UploadError } from "@/server/files";
import { sameOrigin, underRateLimit, verifyTurnstile } from "@/server/guards";
import { confirmation, notification, sendMail } from "@/server/mail";
import { store, submitterEmail, type Uploads } from "@/server/store";

const MAX_BODY_BYTES = 40 * 1024 * 1024;
const MAX_FILES_PER_FIELD = 10;


const fail = (status: number, error: string, fields?: Record<string, string>) => NextResponse.json({ ok: false, error, fields }, { status });

export async function POST(request: Request, { params }: { params: Promise<{ form: string }> }) {
  const { form } = await params;
  const def = Object.hasOwn(FORMS, form) ? FORMS[form as FormId] : undefined;
  if (!def) return fail(404, "Not found.");

  const env = await cfEnv();
  if (!env.DB) return fail(503, "Forms are not available on this preview. Please email info@discoveryaerospace.aero.");
  if (!sameOrigin(request, env.SITE_URL)) return fail(403, "Request refused.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return fail(413, "Your files are too large in total.");

  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return fail(400, "Something went wrong. Please try again.");
  }

  const ref = crypto.randomUUID();
  const shortRef = ref.slice(0, 8).toUpperCase();
  // Bots fill the hidden field: pretend success, store nothing.
  if (fd.get(HONEYPOT)) return NextResponse.json({ ok: true, ref: shortRef });

  const ip = request.headers.get("cf-connecting-ip");
  if (!(await verifyTurnstile(String(fd.get("cf-turnstile-response") ?? ""), env.TURNSTILE_SECRET_KEY, ip))) {
    return fail(400, "The spam check did not pass. Please try again.");
  }
  // RATE_LIMIT_MAX is only raised on local/preview test environments (end-to-end tests send all six forms).
  if (!(await underRateLimit(env.DB, ip ?? "unknown", env.RATE_LIMIT_SALT, Date.now(), Number(env.RATE_LIMIT_MAX) || undefined))) {
    return fail(429, "Too many submissions. Please wait 10 minutes and try again.");
  }

  const options = await getContent("formOptions");
  const parsed = buildSchema(def, options).safeParse(formDataToObject(fd, def));
  if (!parsed.success) return fail(400, "Please check the highlighted fields.", fieldErrors(parsed.error));

  // Check every file before storing any.
  const checked: { field: string; key: string; file: Awaited<ReturnType<typeof checkFile>> }[] = [];
  try {
    for (const f of allFields(def)) {
      if (f.kind !== "file") continue;
      const files = fd.getAll(f.name).filter((v): v is File => typeof v !== "string" && v.size > 0);
      if (f.required && files.length === 0) return fail(400, "Please check the highlighted fields.", { [f.name]: "Required" });
      if (files.length > (f.multiple ? MAX_FILES_PER_FIELD : 1)) return fail(400, "Too many files.", { [f.name]: "Too many files" });
      for (const file of files) {
        const c = await checkFile(file, f.accept);
        checked.push({ field: f.name, key: `${def.id}/${crypto.randomUUID()}.${c.ext}`, file: c });
      }
    }
  } catch (e) {
    if (e instanceof UploadError) return fail(400, e.message);
    throw e;
  }

  try {
    const uploads: Uploads = {};
    for (const c of checked) {
      await env.UPLOADS.put(c.key, c.file.bytes, { httpMetadata: { contentType: c.file.contentType } });
      (uploads[c.field] ??= []).push(c.key);
    }
    await store(env.DB, def.id, ref, parsed.data as Record<string, unknown>, uploads);
  } catch {
    // Never log submitted values: only which form failed.
    console.error(`form store failed: ${def.id}`);
    // Don't keep personal files with no row pointing at them.
    await env.UPLOADS.delete(checked.map((c) => c.key)).catch(() => {});
    return fail(500, "Something went wrong. Please try again, or email info@discoveryaerospace.aero.");
  }

  await Promise.all([
    sendMail(env, notification(env, def.tag, def.title, shortRef), `${def.id} notification`),
    sendMail(env, confirmation(env, submitterEmail(def.id, parsed.data as Record<string, unknown>), def.title, shortRef), `${def.id} confirmation`),
  ]);
  return NextResponse.json({ ok: true, ref: shortRef });
}
