// Zod schemas generated from the form definitions, shared by the browser and the server.
// Input is the raw FormData converted by `formDataToObject`: strings, string arrays, files.
import { z } from "zod";
import type { FormOptions } from "@/content/defaults";
import { COUNTRY_CODES } from "./countries";
import { allFields, optionValues, type Field, type FormDef, type Option } from "./definitions";

const empty = (v: unknown) => (v === "" || v === null ? undefined : v);
const safeText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    // Control characters (other than tab/newline) never belong in a form field.
    .refine((s) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(s), "Remove unusual characters");

export function resolveOptions(field: Field & { options: Option[] | string }, options: FormOptions): string[] {
  if (Array.isArray(field.options)) return optionValues(field.options);
  if (field.options === "countries") return COUNTRY_CODES;
  return options[field.options as keyof FormOptions];
}

function fieldSchema(field: Field, options: FormOptions): z.ZodType | null {
  let s: z.ZodType;
  switch (field.kind) {
    case "file":
      return null; // checked separately (magic bytes, size) in server/files.ts
    case "text":
    case "textarea":
      s = safeText(field.max ?? (field.kind === "textarea" ? 2000 : 200)).min(1, "Required");
      break;
    case "email":
      s = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address"));
      break;
    case "tel":
      s = z.string().trim().regex(/^\+?[0-9 ()\-]{6,25}$/, "Enter a valid phone number");
      break;
    case "url":
      s = z
        .string()
        .trim()
        .max(300)
        .pipe(z.url({ protocol: /^https?$/, error: "Enter a full web address starting with https://" }));
      break;
    case "date":
      s = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a date");
      break;
    case "number":
      s = z.coerce.number({ error: "Enter a number" }).int("Enter a whole number").min(field.min).max(field.max);
      break;
    case "select":
    case "hidden":
      s = z.enum(resolveOptions(field as Field & { options: Option[] }, options) as [string, ...string[]], "Choose an option");
      break;
    case "multiselect": {
      const arr = z.array(z.enum(resolveOptions(field, options) as [string, ...string[]])).max(50);
      s = field.required ? arr.min(1, "Choose at least one") : arr;
      return z.preprocess((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]), s);
    }
    case "checkbox":
      return field.required
        ? z.literal("on", "Please tick to confirm").transform(() => true)
        : z.preprocess((v) => v === "on", z.boolean());
  }
  return z.preprocess(empty, field.required ? s : s.optional());
}

/** Schema for a whole form, or for one step of it. Fields hidden by `showIf` are skipped. */
export function buildSchema(def: FormDef, options: FormOptions, stepIndex?: number) {
  const fields = stepIndex === undefined ? allFields(def) : def.steps[stepIndex].fields;
  const shape: Record<string, z.ZodType> = {};
  const conditional: Field[] = [];
  for (const f of fields) {
    const fs = fieldSchema(f, options);
    if (!fs) continue;
    if (f.showIf) conditional.push(f);
    shape[f.name] = f.showIf ? z.unknown() : fs;
  }
  return z
    .object(shape)
    .strip()
    .superRefine((data, ctx) => {
      for (const f of conditional) {
        if (data[f.showIf!] !== true) {
          delete (data as Record<string, unknown>)[f.name];
          continue;
        }
        const r = fieldSchema(f, options)!.safeParse(data[f.name]);
        if (!r.success) ctx.addIssue({ code: "custom", path: [f.name], message: r.error.issues[0]?.message ?? "Invalid" });
        else (data as Record<string, unknown>)[f.name] = r.data;
      }
    });
}

/** FormData → plain object: repeated names become arrays, files are left out. */
export function formDataToObject(fd: FormData, def: FormDef): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of allFields(def)) {
    if (f.kind === "file") continue;
    const values = fd.getAll(f.name).filter((v): v is string => typeof v === "string");
    out[f.name] = f.kind === "multiselect" ? values : values[0];
  }
  return out;
}

/** First error message per field, for showing next to the inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
