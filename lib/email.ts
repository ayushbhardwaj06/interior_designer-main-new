import nodemailer, { type Transporter } from "nodemailer";

/**
 * Email notifications via Nodemailer (SMTP).
 *
 * Configure in `.env`:
 * - EMAIL_USER          sending mailbox (e.g. your Gmail address)
 * - EMAIL_PASS          Gmail **App Password** (Google Account → Security →
 *                       2-Step Verification → App passwords) — not your
 *                       normal password
 * - EMAIL_FROM          optional display sender, defaults to EMAIL_USER
 * - NOTIFICATION_EMAIL  where studio alerts go, defaults to EMAIL_USER
 * - EMAIL_HOST/PORT     optional, defaults to smtp.gmail.com:587
 *
 * Until EMAIL_USER + EMAIL_PASS are set, every send is a no-op that logs
 * once and returns false — forms keep working exactly as before.
 */

let cachedTransporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (cachedTransporter !== undefined) return cachedTransporter;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    cachedTransporter = null;
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST ?? "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT ?? 587),
    secure: Number(process.env.EMAIL_PORT ?? 587) === 465,
    auth: { user, pass },
  });

  return cachedTransporter;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function detailRows(rows: Array<[string, string]>): string {
  return rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 0;color:#5a5347;font-size:13px;width:130px;">${escapeHtml(label)}</td><td style="padding:6px 0;color:#1b1814;font-size:14px;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
}

function emailShell(title: string, rowsHtml: string): string {
  return `<!doctype html>
<html><body style="margin:0;padding:24px;background:#f7f2e9;font-family:Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5dcc8;border-radius:16px;padding:28px;">
    <p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#a9824f;">Kalptaru Design Studio</p>
    <h1 style="margin:10px 0 4px;font-family:Georgia,serif;font-size:24px;color:#1b1814;">${escapeHtml(title)}</h1>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;">${rowsHtml}</table>
    <p style="margin:20px 0 0;font-size:12px;color:#77796a;">Sent from the studio website. Reply to the phone number above to respond.</p>
  </div>
</body></html>`;
}

async function sendStudioNotification(subject: string, title: string, rows: Array<[string, string]>): Promise<boolean> {
  const transporter = getTransporter();

  if (!transporter) {
    console.info("EMAIL_SKIPPED_NOT_CONFIGURED", { subject });
    return false;
  }

  const from =
    process.env.EMAIL_FROM ??
    (process.env.EMAIL_USER
      ? `Kalptaru Design Studio <${process.env.EMAIL_USER}>`
      : undefined);
  const to = process.env.NOTIFICATION_EMAIL ?? process.env.EMAIL_USER;

  if (!from || !to) return false;

  try {
    await transporter.sendMail({
      from,
      to,
      subject,
      html: emailShell(title, detailRows(rows)),
      text: `${title}\n\n${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}`,
    });
    return true;
  } catch (error) {
    const record =
      typeof error === "object" && error !== null
        ? (error as { code?: unknown })
        : {};
    console.error("EMAIL_SEND_FAILED", {
      code: typeof record.code === "string" ? record.code : "UNKNOWN",
    });
    return false;
  }
}

export async function sendContactNotification(contact: {
  name: string;
  email?: string | null;
  phoneNumber: string;
  location: string;
  message: string;
}): Promise<boolean> {
  const rows: Array<[string, string]> = [
    ["Name", contact.name],
    ["Phone", contact.phoneNumber],
    ["Location", contact.location],
  ];
  if (contact.email) rows.push(["Email", contact.email]);
  rows.push(["Message", contact.message]);

  return sendStudioNotification(
    `New website enquiry — ${contact.name}`,
    "New website enquiry",
    rows,
  );
}

export async function sendEnquiryNotification(enquiry: {
  name: string;
  phoneNumber: string;
  location: string;
  subjectType: string;
  subjectTitle: string;
  categoryName?: string | null;
}): Promise<boolean> {
  const rows: Array<[string, string]> = [
    ["Name", enquiry.name],
    ["Phone", enquiry.phoneNumber],
    ["Location", enquiry.location],
    ["Enquiry for", `${enquiry.subjectTitle} (${enquiry.subjectType})`],
  ];
  if (enquiry.categoryName) rows.push(["Category", enquiry.categoryName]);

  return sendStudioNotification(
    `New ${enquiry.subjectType.toLowerCase()} enquiry — ${enquiry.subjectTitle}`,
    "New product enquiry",
    rows,
  );
}

export async function sendSubscriberNotification(email: string): Promise<boolean> {
  return sendStudioNotification(
    "New Studio Letter subscriber",
    "New subscriber",
    [["Email", email]],
  );
}
