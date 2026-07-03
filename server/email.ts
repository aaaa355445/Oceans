import nodemailer from "nodemailer";
import type { ContactSubmission, Order } from "@shared/schema";

const ZOHO_EMAIL = process.env.ZOHO_EMAIL;
const ZOHO_APP_PASSWORD = process.env.ZOHO_APP_PASSWORD;
const ZOHO_SMTP_HOST = process.env.ZOHO_SMTP_HOST || "smtp.zoho.in";

const ADMIN_NOTIFY_EMAIL = "ayush@studentpeeps.club";

export function isEmailConfigured(): boolean {
  return Boolean(ZOHO_EMAIL && ZOHO_APP_PASSWORD);
}

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: ZOHO_SMTP_HOST,
      port: 465,
      secure: true,
      auth: {
        user: ZOHO_EMAIL,
        pass: ZOHO_APP_PASSWORD,
      },
    });
  }
  return transporter;
}

type MailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

async function send({ to, subject, html, replyTo }: MailInput): Promise<void> {
  const tx = getTransporter();
  if (!tx) {
    console.warn(
      `[email] Skipping email "${subject}" to ${to} — ZOHO_EMAIL / ZOHO_APP_PASSWORD not configured.`,
    );
    return;
  }
  try {
    await tx.sendMail({
      from: `"Oceans" <${ZOHO_EMAIL}>`,
      to,
      subject,
      html,
      replyTo,
    });
    console.log(`[email] Sent "${subject}" to ${to}`);
  } catch (err) {
    console.error(`[email] Failed to send "${subject}" to ${to}:`, err);
  }
}

const esc = (v?: string | null): string =>
  (v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const wrap = (heading: string, body: string) => `
  <div style="font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1a1a2e;">
    <h2 style="font-size: 18px; margin: 0 0 16px;">${heading}</h2>
    ${body}
    <hr style="border: none; border-top: 1px solid #e5e5ef; margin: 24px 0;" />
    <p style="font-size: 12px; color: #8888a0; margin: 0;">Oceans — India's invite-only community of VC &amp; PE professionals.</p>
  </div>
`;

const row = (label: string, value?: string | null) =>
  value
    ? `<p style="margin: 4px 0; font-size: 14px;"><strong style="color:#4F46E5;">${label}:</strong> ${esc(value)}</p>`
    : "";

const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export async function sendContactEmails(s: ContactSubmission): Promise<void> {
  if (!isEmailConfigured()) return;

  const adminBody = `
    <p style="font-size: 14px; margin: 0 0 12px;">A new contact form submission has come in:</p>
    ${row("Name", s.name)}
    ${row("Email", s.email)}
    ${row("Firm", s.firm)}
    ${row("Role", s.role)}
    ${row("Reason", s.reason)}
    <p style="margin: 12px 0 4px; font-size: 14px;"><strong style="color:#4F46E5;">Message:</strong></p>
    <p style="margin: 0; font-size: 14px; white-space: pre-wrap;">${esc(s.message)}</p>
  `;

  await send({
    to: ADMIN_NOTIFY_EMAIL,
    subject: `New contact form submission — ${esc(s.name)}`,
    html: wrap("New contact submission", adminBody),
    replyTo: s.email,
  });

  const userBody = `
    <p style="font-size: 14px;">Hi ${esc(s.name)},</p>
    <p style="font-size: 14px;">Thanks for reaching out to Oceans — we've received your message and someone from our team will get back to you shortly.</p>
    <p style="font-size: 14px;">For reference, here's what you sent us:</p>
    <p style="margin: 0; font-size: 14px; white-space: pre-wrap; color:#555;">${esc(s.message)}</p>
  `;

  await send({
    to: s.email,
    subject: "We've received your message — Oceans",
    html: wrap("Thanks for getting in touch", userBody),
  });
}

export async function sendOrderEmails(o: Order): Promise<void> {
  if (!isEmailConfigured()) return;

  const adminBody = `
    <p style="font-size: 14px; margin: 0 0 12px;">A new membership application has been submitted and the fee was collected:</p>
    ${row("Name", o.fullName)}
    ${row("Email", o.email)}
    ${row("Phone", o.phone)}
    ${row("Firm / Fund", o.firm)}
    ${row("LinkedIn", o.linkedinUrl)}
    ${row("Coupon", o.couponCode)}
    ${row("Amount paid", formatINR(o.amount))}
    ${row("Status", o.status)}
    ${o.reason ? `<p style="margin: 12px 0 4px; font-size: 14px;"><strong style="color:#4F46E5;">Why they want to join:</strong></p><p style="margin: 0; font-size: 14px; white-space: pre-wrap;">${esc(o.reason)}</p>` : ""}
  `;

  await send({
    to: ADMIN_NOTIFY_EMAIL,
    subject: `New membership application — ${esc(o.fullName)} (${formatINR(o.amount)})`,
    html: wrap("New membership application", adminBody),
    replyTo: o.email,
  });

  const userBody = `
    <p style="font-size: 14px;">Hi ${esc(o.fullName)},</p>
    <p style="font-size: 14px;">Thank you for applying to join Oceans. We've received your application and your one-time fee of <strong>${formatINR(o.amount)}</strong> to hold your seat.</p>
    <p style="font-size: 14px;">Every applicant is personally reviewed. We'll be in touch soon about next steps. If your application isn't approved, your fee is refunded in full.</p>
  `;

  await send({
    to: o.email,
    subject: "Your Oceans membership application — received",
    html: wrap("We've received your application", userBody),
  });
}
