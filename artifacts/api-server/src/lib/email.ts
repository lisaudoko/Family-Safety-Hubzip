import nodemailer from "nodemailer";
import { logger } from "./logger.js";

// Read at call time (not import time) so tests can exercise the production path.
const isProduction = (): boolean => process.env.NODE_ENV === "production";

/** Thrown by sends that must not silently succeed when no mail server is set up. */
export class EmailNotConfiguredError extends Error {
  constructor() {
    super("SMTP is not configured");
    this.name = "EmailNotConfiguredError";
  }
}

/** Thrown when a mail server is configured but rejected or couldn't deliver the message. */
export class EmailSendError extends Error {
  constructor() {
    super("The email could not be sent");
    this.name = "EmailSendError";
  }
}

// With no SMTP configured, dev/test logs the message body so flows stay testable.
// In production the body (reset/verification codes) must never reach the logs, so
// only the failure is recorded.
function noTransport(kind: string, to: string, body: string): void {
  if (isProduction()) {
    logger.error({ kind }, "SMTP not configured - email was NOT sent");
    return;
  }
  logger.info({ kind, to }, `[email] SMTP not configured - ${body}`);
}

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
      // Without these a blocked or unreachable mail server can hang a request for
      // minutes; fail fast so the app gets an answer.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return transporter;
}

type Transport = NonNullable<ReturnType<typeof getTransporter>>;

// Sends one message. A provider rejection (bad login, unverified sender, blocked
// connection) is logged with the SMTP code/response - never the credentials - and
// surfaced as EmailSendError so routes can report it instead of a bare 500.
async function deliver(kind: string, transport: Transport, message: Parameters<Transport["sendMail"]>[0]): Promise<void> {
  try {
    await transport.sendMail(message);
  } catch (err) {
    const e = err as { code?: string; command?: string; responseCode?: number; response?: string; message?: string };
    logger.error(
      {
        kind,
        smtp: {
          code: e.code,
          command: e.command,
          responseCode: e.responseCode,
          response: e.response?.slice(0, 200),
          message: e.message?.slice(0, 200),
        },
      },
      "SMTP send failed",
    );
    throw new EmailSendError();
  }
}

export async function sendPasswordResetEmail(to: string, code: string): Promise<void> {
  const transport = getTransporter();
  if (!transport) {
    noTransport("password_reset", to, `reset code: ${code}`);
    return;
  }
  await deliver("password_reset", transport, {
    from: process.env.SMTP_FROM ?? "no-reply@digitalvillage.app",
    to,
    subject: "Your Digital Village password reset code",
    text: `Your password reset code is ${code}. It expires in 15 minutes. If you didn't request this, you can ignore this email.`,
  });
}

export async function sendEmailVerificationEmail(to: string, code: string): Promise<void> {
  const transport = getTransporter();
  if (!transport) {
    noTransport("email_verification", to, `verification code: ${code}`);
    // Dev/test log the code so flows stay testable. In production nothing was
    // sent, so say so instead of letting callers report a false success.
    if (isProduction()) throw new EmailNotConfiguredError();
    return;
  }
  await deliver("email_verification", transport, {
    from: process.env.SMTP_FROM ?? "no-reply@digitalvillage.app",
    to,
    subject: "Verify your Digital Village email",
    text: `Your email verification code is ${code}. It expires in 15 minutes. If you didn't request this, you can ignore this email.`,
  });
}

export interface WeeklyDigestDeviceHealth {
  name: string;
  platform: string;
  stale: boolean;
  lastSyncedAt: string | null;
}

export interface WeeklyDigestChildBreakdown {
  childName: string;
  totalDurationSeconds: number;
  eventCount: number;
}

export interface WeeklyDigestData {
  from: string;
  to: string;
  familyTotalDurationSeconds: number;
  familyEventCount: number;
  byChild: WeeklyDigestChildBreakdown[];
  activityHighlights: { activityType: string; eventCount: number }[];
  devices: WeeklyDigestDeviceHealth[];
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.round((totalSeconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

function buildWeeklyDigestText(data: WeeklyDigestData): string {
  const lines: string[] = [];
  lines.push(`Digital Village weekly digest: ${data.from.slice(0, 10)} to ${data.to.slice(0, 10)}`);
  lines.push("");
  lines.push(
    `Total screen time: ${formatDuration(data.familyTotalDurationSeconds)} across ${data.familyEventCount} sessions.`,
  );
  if (data.byChild.length > 0) {
    lines.push("");
    lines.push("Per-child breakdown:");
    for (const c of data.byChild) {
      lines.push(`  - ${c.childName}: ${formatDuration(c.totalDurationSeconds)} (${c.eventCount} sessions)`);
    }
  }
  if (data.activityHighlights.length > 0) {
    lines.push("");
    lines.push("Activity highlights:");
    for (const a of data.activityHighlights) {
      lines.push(`  - ${a.activityType}: ${a.eventCount}`);
    }
  }
  if (data.devices.length > 0) {
    lines.push("");
    lines.push("Device sync health:");
    for (const d of data.devices) {
      lines.push(
        `  - ${d.name} (${d.platform}): ${d.stale ? "STALE / offline" : "in sync"}${
          d.lastSyncedAt ? ` — last synced ${d.lastSyncedAt}` : " — never synced"
        }`,
      );
    }
  }
  return lines.join("\n");
}

// Sends a weekly summary email to a parent. This is triggered on-demand via
// POST /api/notifications/weekly-digest/send rather than on a schedule -
// this app has no cron/background job infra (see devices.ts staleness
// comment), and adding one is out of scope for this phase. Automatic weekly
// sending would require introducing a scheduler (e.g. node-cron) or an
// external trigger (e.g. a Replit scheduled deployment / GitHub Action
// hitting this endpoint) - recommended as a followup, not built here.
export async function sendWeeklyDigestEmail(to: string, data: WeeklyDigestData): Promise<void> {
  const text = buildWeeklyDigestText(data);
  const transport = getTransporter();
  if (!transport) {
    noTransport("weekly_digest", to, `weekly digest:\n${text}`);
    // Production + no mail server: nothing was sent, so don't report success.
    if (isProduction()) throw new EmailNotConfiguredError();
    return;
  }
  await deliver("weekly_digest", transport, {
    from: process.env.SMTP_FROM ?? "no-reply@digitalvillage.app",
    to,
    subject: "Your Digital Village weekly family digest",
    text,
  });
}
