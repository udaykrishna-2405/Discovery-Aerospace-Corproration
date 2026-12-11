// Email through Resend's HTTP API. The notification to info@ carries no personal data:
// only the form type, a reference and a link to the private admin.

type Mail = { to: string; subject: string; text: string };

export async function sendMail(env: CloudflareEnv, mail: Mail, logLabel: string): Promise<void> {
  if (!env.RESEND_API_KEY) {
    console.info(`mail skipped (no RESEND_API_KEY): ${logLabel}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [mail.to], subject: mail.subject, text: mail.text }),
  });
  if (!res.ok) console.error(`mail failed: ${logLabel} status ${res.status}`);
}

export function notification(env: CloudflareEnv, tag: string, title: string, ref: string): Mail {
  return {
    to: env.NOTIFY_EMAIL,
    subject: `${tag} New ${title.toLowerCase()} ${ref}`,
    text: [`Form: ${title}`, `Reference: ${ref}`, "", `Open it in the private admin: ${env.SITE_URL}/admin/ops`].join("\n"),
  };
}

export function confirmation(env: CloudflareEnv, to: string, title: string, ref: string): Mail {
  return {
    to,
    subject: `We received your ${title.toLowerCase()} (ref ${ref})`,
    text: [
      "Thank you. We have received your submission and will reply from info@discoveryaerospace.aero.",
      "",
      `Your reference: ${ref}`,
      "",
      "Discovery Aerospace Corporation Limited",
      env.SITE_URL,
      "",
      "If you did not send this, you can ignore this email.",
    ].join("\n"),
  };
}
