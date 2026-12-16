import nodemailer from "nodemailer";
import {
  getFeedbackReplyEmail,
  type FeedbackCategory,
  type UserFeedbackItem,
} from "@/lib/feedback";

function getSmtpConfig() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "465");
  return { user, pass, host, port };
}

function createSmtpTransport(
  host: string,
  port: number,
  user: string,
  pass: string
) {
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendTrialInviteEmail(params: {
  toEmail: string;
  trialCode: string;
  activationUrl: string;
  maxEvaluations: number | null;
  expiresAt: number;
}): Promise<{ sentVia: "smtp" | "dev_console" }> {
  const { user, pass, host, port } = getSmtpConfig();
  const quotaLabel =
    params.maxEvaluations === null
      ? "Unlimited evaluations"
      : `${params.maxEvaluations} essay evaluations`;
  const expiresLabel = new Date(params.expiresAt).toLocaleDateString();

  if (!user || !pass) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `\n[Ktabti Trial Invite] To: ${params.toEmail} | Key: ${params.trialCode} | Link: ${params.activationUrl}\n`
      );
      return { sentVia: "dev_console" };
    }
    throw new Error(
      "Email sending is not configured (missing SMTP_USER / SMTP_PASS)."
    );
  }

  const transporter = createSmtpTransport(host, port, user, pass);

  await transporter.sendMail({
    from: `"Ktabti Coach" <${user}>`,
    to: params.toEmail,
    subject: `Your Ktabti BAC English Coach Trial Key: ${params.trialCode}`,
    text: `You have been invited to try Ktabti (Algerian Lycée & BAC English Writing Coach)!\n\nYour personal trial key: ${params.trialCode}\nQuota: ${quotaLabel} (valid until ${expiresLabel})\n\nActivate it with your email here:\n${params.activationUrl}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #0A382C; margin-top: 0;">Ktabti — Your BAC Writing Coach Trial</h2>
        <p style="color: #334155; font-size: 14px;">Use your personal trial key below to unlock <strong>${quotaLabel}</strong> (valid until ${expiresLabel}):</p>
        <div style="font-size: 24px; font-weight: bold; letter-spacing: 3px; text-align: center; padding: 14px; background: #f8fafc; border-radius: 8px; color: #0F172A; margin: 16px 0; border: 1px solid #e2e8f0;">
          ${params.trialCode}
        </div>
        <p style="text-align: center; margin: 20px 0;">
          <a href="${params.activationUrl}" style="display: inline-block; background: #0A382C; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 22px; border-radius: 8px; font-size: 14px;">
            Activate My Trial
          </a>
        </p>
        <p style="color: #64748b; font-size: 12px;">This trial key is linked exclusively to ${params.toEmail}.</p>
      </div>
    `,
  });

  return { sentVia: "smtp" };
}

export async function sendAdminActivationAlert(params: {
  code: string;
  studentEmail: string;
  label?: string;
  maxEvaluations: number | null;
  activatedAt: number;
}): Promise<void> {
  const { user, pass, host, port } = getSmtpConfig();
  const notifyTo =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.SMTP_USER?.trim();

  const quotaLabel =
    params.maxEvaluations === null
      ? "Unlimited"
      : `${params.maxEvaluations} evals`;

  if (!user || !pass || !notifyTo) {
    console.info(
      `[Ktabti Admin Alert] Student ${params.studentEmail} activated trial key ${params.code} (${quotaLabel}).`
    );
    return;
  }

  const transporter = createSmtpTransport(host, port, user, pass);

  await transporter.sendMail({
    from: `"Ktabti Alerts" <${user}>`,
    to: notifyTo,
    subject: `New Trial Activated: ${params.code} (${params.studentEmail})`,
    text: `A student just activated a Ktabti trial key.\n\nKey: ${params.code}\nStudent Email: ${params.studentEmail}\nLabel: ${params.label || "-"}\nQuota: ${quotaLabel}\nTime: ${new Date(params.activatedAt).toLocaleString()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 18px; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h3 style="color: #0A382C; margin-top: 0;">Student Trial Activated</h3>
        <p style="font-size: 14px; color: #334155;">
          <strong>${params.studentEmail}</strong> activated trial key <strong>${params.code}</strong>.
        </p>
        <ul style="font-size: 13px; color: #475569; padding-left: 18px;">
          <li>Label: ${params.label || "None"}</li>
          <li>Quota: ${quotaLabel}</li>
          <li>Activated: ${new Date(params.activatedAt).toLocaleString()}</li>
        </ul>
      </div>
    `,
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendUserFeedbackAlert(
  item: UserFeedbackItem
): Promise<{ sentVia: "smtp" | "console" }> {
  const { user, pass, host, port } = getSmtpConfig();
  const notifyTo =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.SMTP_USER?.trim();

  const replyEmail = getFeedbackReplyEmail(item);
  const contactSummary =
    item.studentEmail && item.contact && item.contact !== item.studentEmail
      ? `${item.studentEmail} (contact: ${item.contact})`
      : item.studentEmail || item.contact || "No contact";

  const ratingLabel = item.rating ? `${item.rating}/5 ★` : "No rating";
  const contextLabel = [
    item.studyYear,
    item.studyBranch,
    item.locale ? item.locale.toUpperCase() : null,
  ]
    .filter(Boolean)
    .join(" · ");

  if (!user || !pass || !notifyTo) {
    console.info(
      `\n[Ktabti User Feedback] [${item.category}] (${ratingLabel}) ${contextLabel ? `[${contextLabel}]` : ""}\nFrom: ${item.name || "Anonymous"} (${contactSummary})\nMessage: ${item.message}\n`
    );
    return { sentVia: "console" };
  }

  const transporter = createSmtpTransport(host, port, user, pass);

  await transporter.sendMail({
    from: `"Ktabti Feedback" <${user}>`,
    to: notifyTo,
    replyTo: replyEmail || undefined,
    subject: `[Ktabti Feedback · ${item.category.toUpperCase()}] ${ratingLabel}${item.name ? ` — ${item.name}` : ""}`,
    text: `New student/user feedback on Ktabti\n\nCategory: ${item.category}\nRating: ${ratingLabel}\nContext: ${contextLabel || "-"}\nName: ${item.name || "Anonymous"}\nContact: ${contactSummary}\nTime: ${new Date(item.createdAt).toLocaleString()}\n\nMessage:\n${item.message}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h3 style="color: #0A382C; margin-top: 0;">New Student / User Feedback</h3>
        <p style="font-size: 13px; color: #475569; margin: 6px 0;">
          <strong>Category:</strong> ${escapeHtml(item.category)} &nbsp;|&nbsp;
          <strong>Rating:</strong> ${escapeHtml(ratingLabel)}
          ${contextLabel ? `<br/><strong>Student Profile:</strong> ${escapeHtml(contextLabel)}` : ""}
          <br/><strong>From:</strong> ${escapeHtml(item.name || "Anonymous")} (${escapeHtml(contactSummary)})
        </p>
        <div style="margin-top: 14px; padding: 14px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; color: #0f172a; font-size: 14px; white-space: pre-wrap;">${escapeHtml(item.message)}</div>
      </div>
    `,
  });

  return { sentVia: "smtp" };
}

export async function sendStudentReplyAlert(params: {
  item: UserFeedbackItem;
  replyMessage: string;
}): Promise<{ sentVia: "smtp" | "console" }> {
  const { user, pass, host, port } = getSmtpConfig();
  const notifyTo =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.SMTP_USER?.trim();

  const { item, replyMessage } = params;
  const replyEmail = getFeedbackReplyEmail(item);
  const senderLabel = item.name || replyEmail || "Student";

  if (!user || !pass || !notifyTo) {
    console.info(
      `\n[Ktabti Student Reply] From: ${senderLabel} (${replyEmail || "no email"})\nThread: ${item.message}\nReply: ${replyMessage}\n`
    );
    return { sentVia: "console" };
  }

  const transporter = createSmtpTransport(host, port, user, pass);

  await transporter.sendMail({
    from: `"Ktabti Feedback" <${user}>`,
    to: notifyTo,
    replyTo: replyEmail || undefined,
    subject: `[Ktabti Follow-up Reply] From ${senderLabel}`,
    text: `A student replied to their feedback thread on Ktabti\n\nFrom: ${senderLabel}${replyEmail ? ` (${replyEmail})` : ""}\nOriginal message: ${item.message}\n\nStudent's new reply:\n${replyMessage}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h3 style="color: #0A382C; margin-top: 0;">Student Replied to Feedback Thread</h3>
        <p style="font-size: 13px; color: #475569; margin: 6px 0;">
          <strong>From:</strong> ${escapeHtml(senderLabel)}
          ${replyEmail ? `(${escapeHtml(replyEmail)})` : ""}
        </p>
        <div dir="auto" style="margin-top: 12px; padding: 14px; background: #f0f9ff; border-radius: 8px; border: 1px solid #bae6fd; color: #0c4a6e; font-size: 14px; white-space: pre-wrap;">${escapeHtml(replyMessage)}</div>
        <p style="font-size: 12px; color: #64748b; margin: 14px 0 4px;"><strong>Original feedback:</strong></p>
        <div dir="auto" style="padding: 10px 12px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; color: #475569; font-size: 13px; white-space: pre-wrap;">${escapeHtml(item.message)}</div>
      </div>
    `,
  });

  return { sentVia: "smtp" };
}

export async function sendFeedbackReplyEmail(params: {
  toEmail: string;
  studentName?: string;
  originalMessage: string;
  replyMessage: string;
  category: FeedbackCategory;
  locale?: "en" | "ar";
}): Promise<{ sentVia: "smtp" | "dev_console" }> {
  const { user, pass, host, port } = getSmtpConfig();
  const replyToAddress =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.SMTP_USER?.trim();

  if (!user || !pass) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `\n[Ktabti Feedback Reply] To: ${params.toEmail}\nReply: ${params.replyMessage}\n`
      );
      return { sentVia: "dev_console" };
    }
    throw new Error(
      "Email sending is not configured (missing SMTP_USER / SMTP_PASS)."
    );
  }

  const isArabic = params.locale === "ar";
  const greeting = isArabic
    ? params.studentName
      ? `مرحباً ${params.studentName}،`
      : "مرحباً،"
    : params.studentName
      ? `Hi ${params.studentName},`
      : "Hello,";

  const introLine = isArabic
    ? "شكراً لمشاركتك رأيك معنا في منصة كتبتي (Ktabti). إليك رد الأستاذ على رسالتك:"
    : "Thank you for sharing your feedback on Ktabti. Here is the teacher's reply to your message:";

  const originalLabel = isArabic ? "رسالتك الأصلية:" : "Your original message:";
  const replyLabel = isArabic ? "رد الأستاذ:" : "Teacher's reply:";
  const subject = isArabic
    ? "رد الأستاذ على ملاحظتك في كتبتي (Ktabti)"
    : "Reply to your feedback on Ktabti";

  const transporter = createSmtpTransport(host, port, user, pass);

  await transporter.sendMail({
    from: `"Ktabti Coach" <${user}>`,
    to: params.toEmail,
    replyTo: replyToAddress || undefined,
    subject,
    text: `${greeting}\n\n${introLine}\n\n${replyLabel}\n${params.replyMessage}\n\n---\n${originalLabel}\n${params.originalMessage}`,
    html: `
      <div dir="${isArabic ? "rtl" : "ltr"}" style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
        <h2 style="color: #0A382C; margin-top: 0; font-size: 18px;">Ktabti — ${isArabic ? "رد على ملاحظتك" : "Reply to Your Feedback"}</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">${escapeHtml(greeting)}</p>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">${escapeHtml(introLine)}</p>
        <div dir="auto" style="margin: 16px 0; padding: 14px 16px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; color: #064e3b; font-size: 14px; line-height: 1.65; white-space: pre-wrap;">${escapeHtml(params.replyMessage)}</div>
        <p style="color: #64748b; font-size: 12px; margin: 16px 0 6px;"><strong>${escapeHtml(originalLabel)}</strong></p>
        <div dir="auto" style="padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; color: #475569; font-size: 13px; line-height: 1.55; white-space: pre-wrap;">${escapeHtml(params.originalMessage)}</div>
      </div>
    `,
  });

  return { sentVia: "smtp" };
}
