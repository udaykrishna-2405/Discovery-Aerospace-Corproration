import type { FormId } from "@/forms/definitions";
import { getContent } from "@/sanity/content";
import { cfEnv } from "@/server/env";
import { FormRenderer } from "./FormRenderer";

/** Server wrapper: loads the Director's option lists and the Turnstile site key for a form. */
export async function Form({ id, hidden, links }: { id: FormId; hidden?: Record<string, string>; links?: Record<string, string | undefined> }) {
  const [options, env] = await Promise.all([getContent("formOptions"), cfEnv()]);
  return <FormRenderer formId={id} options={options} siteKey={env.TURNSTILE_SITE_KEY} hidden={hidden} links={links} />;
}
