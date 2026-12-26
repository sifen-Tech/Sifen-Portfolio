import nodemailer from "nodemailer";

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt?: Date;
}

interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  senderEmail: string;
  senderName: string;
  receiverEmail: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

function stripHeaderControlChars(value: string): string {
  return value.replace(/[\r\n\0\x00-\x1f\x7f]/g, " ").trim();
}

function getSmtpConfig(): SmtpConfig {
  const host = process.env.BREVO_SMTP_HOST?.trim() ?? "";
  const portRaw = process.env.BREVO_SMTP_PORT?.trim() ?? "";
  const user = process.env.BREVO_SMTP_LOGIN?.trim() ?? "";
  const pass = process.env.BREVO_SMTP_KEY?.trim() ?? "";
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() ?? "";
  const senderName =
    stripHeaderControlChars(process.env.BREVO_SENDER_NAME ?? "") ||
    "My Portfolio";
  const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL?.trim() ?? "";

  const missing: string[] = [];
  if (!host) missing.push("BREVO_SMTP_HOST");
  if (!portRaw) missing.push("BREVO_SMTP_PORT");
  if (!user) missing.push("BREVO_SMTP_LOGIN");
  if (!pass) missing.push("BREVO_SMTP_KEY");
  if (!senderEmail) missing.push("BREVO_SENDER_EMAIL");
  if (!receiverEmail) missing.push("CONTACT_RECEIVER_EMAIL");

  if (missing.length > 0) {
    throw new Error(
      `Missing required email configuration: ${missing.join(", ")}`
    );
  }

  const port = Number(portRaw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Invalid BREVO_SMTP_PORT value.");
  }

  return {
    host,
    port,
    user,
    pass,
    senderEmail,
    senderName,
    receiverEmail,
  };
}

function formatSubmissionDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeStyle: "medium",
    timeZone: "UTC",
  }).format(date) + " UTC";
}

function buildEmailContent(payload: ContactEmailPayload) {
  const submittedAt = payload.submittedAt ?? new Date();
  const formattedDate = formatSubmissionDate(submittedAt);

  const safeName = stripHeaderControlChars(payload.name);
  const safeEmail = stripHeaderControlChars(payload.email);
  const safeSubject = stripHeaderControlChars(payload.subject);
  const safeMessage = payload.message.replace(/\r\n/g, "\n").trim();

  const htmlName = escapeHtml(safeName);
  const htmlEmail = escapeHtml(safeEmail);
  const htmlSubject = escapeHtml(safeSubject);
  const htmlDate = escapeHtml(formattedDate);
  const htmlMessage = escapeHtml(safeMessage).replace(/\n/g, "<br />");

  const text = [
    "New Portfolio Contact Message",
    "=============================",
    "",
    `From: ${safeName}`,
    `Email: ${safeEmail}`,
    `Subject: ${safeSubject}`,
    `Submitted: ${formattedDate}`,
    "",
    "Message:",
    "--------",
    safeMessage,
    "",
    "---",
    "Reply directly to this email to respond to the sender.",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${htmlSubject}</title>
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#F4F8E9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1E251A;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#FAFDF4;border:1px solid #C8D4BE;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="background-color:#A7B89A;padding:24px 28px;border-bottom:1px solid #8FA281;">
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#1E251A;">
            Portfolio Contact Form
          </p>
          <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#1E251A;">
            New Message Received
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-bottom:22px;background-color:#F4F8E9;border:1px solid #D9E3D1;border-radius:12px;">
            <tr>
              <td style="padding:12px 16px;border-bottom:1px solid #D9E3D1;width:130px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#45523D;">
                Sender Name
              </td>
              <td style="padding:12px 16px;border-bottom:1px solid #D9E3D1;font-size:14px;font-weight:600;color:#1E251A;">
                ${htmlName}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 16px;border-bottom:1px solid #D9E3D1;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#45523D;">
                Email Address
              </td>
              <td style="padding:12px 16px;border-bottom:1px solid #D9E3D1;font-size:14px;color:#1E251A;">
                <a href="mailto:${htmlEmail}" style="color:#2D4A22;text-decoration:underline;">${htmlEmail}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:12px 16px;border-bottom:1px solid #D9E3D1;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#45523D;">
                Subject
              </td>
              <td style="padding:12px 16px;border-bottom:1px solid #D9E3D1;font-size:14px;font-weight:600;color:#1E251A;">
                ${htmlSubject}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 16px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#45523D;">
                Submitted
              </td>
              <td style="padding:12px 16px;font-size:13px;color:#45523D;">
                ${htmlDate}
              </td>
            </tr>
          </table>

          <p style="margin:0 0 10px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#45523D;">
            Message
          </p>
          <div style="padding:16px 18px;background-color:#FFFFFF;border:1px solid #D9E3D1;border-radius:12px;font-size:14px;line-height:1.65;color:#1E251A;word-break:break-word;">
            ${htmlMessage}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;background-color:#F4F8E9;border-top:1px solid #D9E3D1;font-size:12px;color:#45523D;">
          You can reply directly to this email to respond to ${htmlName} (${htmlEmail}).
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    safeName,
    safeEmail,
    safeSubject,
    text,
    html,
  };
}

export async function sendContactEmail(payload: ContactEmailPayload) {
  const config = getSmtpConfig();
  const { safeName, safeEmail, safeSubject, text, html } =
    buildEmailContent(payload);

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  await transporter.sendMail({
    from: {
      name: config.senderName,
      address: config.senderEmail,
    },
    to: config.receiverEmail,
    replyTo: {
      name: safeName,
      address: safeEmail,
    },
    subject: `Portfolio Contact: ${safeSubject}`,
    text,
    html,
  });
}
