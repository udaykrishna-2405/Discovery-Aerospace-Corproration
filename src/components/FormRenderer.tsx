"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { FormOptions } from "@/content/defaults";
import { COUNTRIES } from "@/forms/countries";
import { FORMS, HONEYPOT, type Field, type FormId, type Option } from "@/forms/definitions";
import { buildSchema, fieldErrors, formDataToObject } from "@/forms/schemas";
import { Turnstile } from "./Turnstile";

const ACCEPT = { doc: ".pdf,.doc,.docx", image: ".jpg,.jpeg,.png" };
const MAX_FILE_BYTES = 5 * 1024 * 1024;

type Props = {
  formId: FormId;
  options: FormOptions;
  siteKey: string;
  hidden?: Record<string, string>;
  links?: Record<string, string | undefined>; // e.g. supplier terms PDF url
};

export function FormRenderer({ formId, options, siteKey, hidden = {}, links = {} }: Props) {
  const def = FORMS[formId];
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState("");
  const [sentRef, setSentRef] = useState<string | null>(null);
  const last = step === def.steps.length - 1;
  const uid = `f-${formId}`;

  function validate(stepIndex?: number): boolean {
    const form = formRef.current!;
    const data = formDataToObject(new FormData(form), def);
    const result = buildSchema(def, options, stepIndex).safeParse(data);
    const errs = result.success ? {} : fieldErrors(result.error);
    // Files: required, extension and size, checked here for quick feedback (the server checks contents).
    const steps = stepIndex === undefined ? def.steps : [def.steps[stepIndex]];
    for (const f of steps.flatMap((s) => s.fields)) {
      if (f.kind !== "file") continue;
      const input = form.elements.namedItem(f.name) as HTMLInputElement | null;
      const files = Array.from(input?.files ?? []);
      if (f.required && !files.length) errs[f.name] = "Required";
      else if (files.some((x) => x.size > MAX_FILE_BYTES)) errs[f.name] = "Each file must be 5 MB or smaller";
      else if (files.some((x) => !ACCEPT[f.accept].split(",").some((e) => x.name.toLowerCase().endsWith(e)))) {
        errs[f.name] = f.accept === "doc" ? "PDF, DOC or DOCX only" : "JPEG or PNG only";
      }
    }
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      setMessage("Please check the highlighted fields.");
      (form.querySelector(`[name="${first}"]`) as HTMLElement | null)?.focus();
    }
    return !first;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    if (!last) {
      if (validate(step)) setStep(step + 1);
      return;
    }
    if (!validate()) return;
    setStatus("sending");
    try {
      const res = await fetch(`/api/forms/${formId}`, { method: "POST", body: new FormData(formRef.current!) });
      const body = (await res.json()) as { ok: boolean; ref?: string; error?: string; fields?: Record<string, string> };
      if (body.ok && body.ref) {
        setSentRef(body.ref);
        requestAnimationFrame(() => doneRef.current?.focus());
        return;
      }
      setErrors(body.fields ?? {});
      setMessage(body.error ?? "Something went wrong. Please try again.");
      if (body.fields) {
        // Go back to the first step with a server-reported error.
        const i = def.steps.findIndex((s) => s.fields.some((f) => body.fields![f.name]));
        if (i >= 0) setStep(i);
      }
    } catch {
      setMessage("Could not send. Check your connection and try again.");
    }
    setStatus("error");
    setAttempt((n) => n + 1); // the server used up the spam-check token: get a fresh one
  }

  if (sentRef) {
    return (
      <div className="mt-10 max-w-2xl" role="status">
        <h3 ref={doneRef} tabIndex={-1} className="text-xl outline-none">
          Thank you
        </h3>
        <p className="mt-4">
          We have received your {def.title.toLowerCase()}. Your reference is <strong>{sentRef}</strong>. We have sent a confirmation to your
          email.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-10 max-w-3xl" aria-describedby={message ? `${uid}-msg` : undefined}>
      {def.steps.length > 1 ? (
        <div className="mb-10">
          <p className="label text-silver" aria-live="polite">
            Step {step + 1} of {def.steps.length}: {def.steps[step].title}
          </p>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {def.steps.map((s, i) => (
              <span key={s.title} className={`h-1 flex-1 ${i <= step ? "bg-crimson-bright" : "bg-white/15"}`} />
            ))}
          </div>
        </div>
      ) : null}

      {/* Every step stays in the form (hidden), so one FormData carries all answers. */}
      {def.steps.map((s, i) => (
        <fieldset key={s.title} hidden={i !== step} className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
          <legend className="sr-only">{s.title}</legend>
          {s.fields.map((f) =>
            f.showIf && !toggles[f.showIf] ? null : (
              <FieldInput
                key={f.name}
                field={f}
                uid={uid}
                error={errors[f.name]}
                options={options}
                hiddenValue={hidden[f.name]}
                link={f.kind === "checkbox" && f.link ? (links[f.name] ?? f.link.href) : undefined}
                onToggle={(v) => setToggles((t) => ({ ...t, [f.name]: v }))}
              />
            ),
          )}
        </fieldset>
      ))}

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {last ? <Turnstile key={attempt} siteKey={siteKey} /> : null}

      {message ? (
        <p id={`${uid}-msg`} role="alert" className="mt-8 font-semibold text-alert">
          {message}
        </p>
      ) : null}

      <div className="mt-10 flex flex-wrap gap-4">
        {step > 0 ? (
          <button type="button" className="btn-ghost-light" onClick={() => setStep(step - 1)}>
            Back
          </button>
        ) : null}
        <button type="submit" className="btn-solid" disabled={status === "sending"}>
          {last ? (status === "sending" ? "Sending…" : "Send") : "Next"}
        </button>
      </div>
    </form>
  );
}

function labelsFor(field: Field & { options: Option[] | string }, options: FormOptions): { value: string; label: string }[] {
  if (field.options === "countries") return COUNTRIES;
  const list: Option[] = Array.isArray(field.options) ? field.options : options[field.options as keyof FormOptions];
  return list.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
}

function FieldInput({
  field: f,
  uid,
  error,
  options,
  hiddenValue,
  link,
  onToggle,
}: {
  field: Field;
  uid: string;
  error?: string;
  options: FormOptions;
  hiddenValue?: string;
  link?: string;
  onToggle: (v: boolean) => void;
}) {
  const id = `${uid}-${f.name}`;
  const describedBy = [f.hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  const common = { id, name: f.name, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy };
  const span = f.half ? "" : "sm:col-span-2";
  const hint = f.hint ? (
    <span id={`${id}-hint`} className="mt-1 block text-sm text-muted">
      {f.hint}
    </span>
  ) : null;
  const err = error ? (
    <span id={`${id}-err`} className="mt-2 block text-sm font-semibold text-alert">
      {error}
    </span>
  ) : null;
  const label = (
    <>
      {f.label}
      {f.required ? <span className="text-alert"> *</span> : null}
    </>
  );

  switch (f.kind) {
    case "hidden":
      return <input type="hidden" name={f.name} value={hiddenValue ?? f.options[0]} />;
    case "checkbox":
      return (
        <div className="sm:col-span-2">
          <label htmlFor={id} className="flex items-start gap-3">
            <input type="checkbox" {...common} className="mt-1 h-5 w-5 shrink-0 accent-crimson" onChange={(e) => onToggle(e.target.checked)} />
            <span>{label}</span>
          </label>
          {link && f.link ? (
            <Link href={link} className="mt-1 ml-8 inline-block text-sm text-white underline decoration-crimson-bright underline-offset-4" target={link.startsWith("http") ? "_blank" : undefined}>
              {f.link.text}
            </Link>
          ) : null}
          {err}
        </div>
      );
    case "multiselect":
      return (
        <fieldset className="sm:col-span-2" aria-describedby={describedBy}>
          <legend className="font-medium">{label}</legend>
          {hint}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {labelsFor(f, options).map((o) => (
              <label key={o.value} className="flex items-start gap-3">
                <input type="checkbox" name={f.name} value={o.value} className="mt-1 h-5 w-5 shrink-0 accent-crimson" />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
          {err}
        </fieldset>
      );
    case "select":
      return (
        <label htmlFor={id} className={`block font-medium ${span}`}>
          {label}
          {hint}
          <select {...common} className="field" defaultValue="">
            <option value="" disabled>
              Choose…
            </option>
            {labelsFor(f, options).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {err}
        </label>
      );
    case "textarea":
      return (
        <label htmlFor={id} className={`block font-medium ${span}`}>
          {label}
          {hint}
          <textarea {...common} rows={5} maxLength={f.max} className="field" />
          {err}
        </label>
      );
    case "file":
      return (
        <label htmlFor={id} className={`block font-medium ${span}`}>
          {label}
          {hint}
          <input {...common} type="file" accept={ACCEPT[f.accept]} multiple={f.multiple} className="field file:mr-4 file:border-0 file:bg-white file:text-black file:px-4 file:py-2" />
          {err}
        </label>
      );
    case "number":
      return (
        <label htmlFor={id} className={`block font-medium ${span}`}>
          {label}
          {hint}
          <input {...common} type="number" inputMode="numeric" min={f.min} max={f.max} step={1} className="field" />
          {err}
        </label>
      );
    default:
      return (
        <label htmlFor={id} className={`block font-medium ${span}`}>
          {label}
          {hint}
          <input {...common} type={f.kind} maxLength={"max" in f ? f.max : undefined} autoComplete={f.autoComplete} className="field" />
          {err}
        </label>
      );
  }
}
