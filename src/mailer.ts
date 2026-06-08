import nodemailer from "nodemailer";
import { GeneratedScript } from "./types";

export async function sendEmail(scripts: GeneratedScript[]): Promise<void> {
  const user = requireEnv("GMAIL_USER");
  const pass = requireEnv("GMAIL_APP_PASSWORD").replace(/\s+/g, "");
  const recipient = requireEnv("RECIPIENT_EMAIL");

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass
    }
  });

  await transporter.sendMail({
    from: `"Daily Viral Scripts" <${user}>`,
    to: recipient,
    subject: `🔥 Your 3 Viral Scripts for ${formatToday()}`,
    html: buildEmailHtml(scripts)
  });
}

export function buildEmailHtml(scripts: GeneratedScript[]): string {
  const sections = scripts.map((script, index) => renderScriptSection(script, index + 1)).join("");

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#171717;">
    <div style="max-width:720px;margin:0 auto;padding:28px 18px;">
      <div style="background:#ffffff;border:1px solid #e5e5e5;border-radius:8px;overflow:hidden;">
        <div style="padding:24px 24px 12px;">
          <h1 style="margin:0 0 6px;font-size:24px;line-height:1.2;">🔥 Your 3 Viral Scripts for ${escapeHtml(formatToday())}</h1>
          <p style="margin:0;color:#525252;font-size:14px;">Fresh short-form ideas pulled from today&apos;s trend signals.</p>
        </div>
        ${sections}
        <div style="padding:18px 24px 24px;color:#525252;font-size:13px;border-top:1px solid #e5e5e5;">
          Generated at 9AM — go create something today.
        </div>
      </div>
    </div>
  </body>
</html>`;
}

function renderScriptSection(item: GeneratedScript, position: number): string {
  return `<div style="padding:22px 24px;border-top:1px solid #e5e5e5;">
    <div style="font-family:monospace;color:#737373;margin-bottom:14px;">━━━━━━━━━━━━━━━━━━━━━━</div>
    <h2 style="margin:0 0 8px;font-size:18px;line-height:1.3;">Script ${position}</h2>
    <p style="margin:0 0 5px;"><strong>Topic:</strong> ${escapeHtml(item.topic)}</p>
    <p style="margin:0 0 14px;color:#525252;font-size:13px;"><strong>Source:</strong> ${escapeHtml(item.source)} · ${escapeHtml(item.why_trending)}</p>
    <div style="font-size:16px;line-height:1.65;color:#171717;white-space:pre-line;">${escapeHtml(item.script)}</div>

    <div style="font-family:monospace;color:#737373;margin-top:16px;">━━━━━━━━━━━━━━━━━━━━━━</div>
  </div>`;
}

function formatToday(): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date());
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is missing.`);
  }

  return value;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
