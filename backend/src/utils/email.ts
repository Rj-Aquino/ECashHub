import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true for port 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM = process.env.EMAIL_FROM || '"ECashHub" <no-reply@ecashhub.com>';

// ─── Shared HTML wrapper ─────────────────────────────────────────────────────
function buildEmailHtml(title: string, bodyHtml: string): string {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:40px 0;">
      <tr>
        <td align="center">
          <table width="520" cellpadding="0" cellspacing="0"
            style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
            <!-- Header -->
            <tr>
              <td style="background:linear-gradient(135deg,#1a73e8,#0d47a1);padding:32px 40px;text-align:center;">
                <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">ECashHub</h1>
                <p style="margin:6px 0 0;color:#c5d9ff;font-size:13px;">Secure Digital Cash Management</p>
              </td>
            </tr>
            <!-- Body -->
            <tr>
              <td style="padding:40px 40px 32px;">
                ${bodyHtml}
              </td>
            </tr>
            <!-- Footer -->
            <tr>
              <td style="background:#f4f6fb;padding:20px 40px;text-align:center;">
                <p style="margin:0;color:#9aa3af;font-size:12px;">
                  If you didn't request this, you can safely ignore this email.<br/>
                  &copy; ${new Date().getFullYear()} ECashHub. All rights reserved.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>`;
}

// ─── OTP block ───────────────────────────────────────────────────────────────
function otpBlock(otp: string): string {
  return `
    <div style="text-align:center;margin:28px 0;">
      <div style="display:inline-block;background:#f0f5ff;border:2px dashed #1a73e8;
                  border-radius:10px;padding:18px 36px;">
        <span style="font-size:36px;font-weight:800;letter-spacing:10px;color:#1a73e8;
                     font-family:'Courier New',monospace;">${otp}</span>
      </div>
    </div>`;
}

// ─── Email Verification ──────────────────────────────────────────────────────
export async function sendVerificationEmail(to: string, otp: string): Promise<void> {
  const body = `
    <h2 style="margin:0 0 8px;color:#1a1f36;font-size:20px;">Verify Your Email Address</h2>
    <p style="margin:0 0 4px;color:#4a5568;font-size:15px;line-height:1.6;">
      Welcome to ECashHub! Use the code below to verify your email address.
      This code expires in <strong>15 minutes</strong>.
    </p>
    ${otpBlock(otp)}
    <p style="margin:0;color:#718096;font-size:13px;text-align:center;">
      Enter this code in the app to activate your account.
    </p>`;

  await transporter.sendMail({
    from: FROM,
    to,
    subject: 'ECashHub — Verify Your Email',
    html: buildEmailHtml('Verify Your Email', body),
  });
}

// ─── Password Reset ──────────────────────────────────────────────────────────
export async function sendPasswordResetEmail(to: string, otp: string): Promise<void> {
  const body = `
    <h2 style="margin:0 0 8px;color:#1a1f36;font-size:20px;">Reset Your Password</h2>
    <p style="margin:0 0 4px;color:#4a5568;font-size:15px;line-height:1.6;">
      We received a request to reset your ECashHub password.
      Use the code below. It expires in <strong>15 minutes</strong>.
    </p>
    ${otpBlock(otp)}
    <p style="margin:0;color:#718096;font-size:13px;text-align:center;">
      Enter this code along with your new password to complete the reset.
    </p>`;

  await transporter.sendMail({
    from: FROM,
    to,
    subject: 'ECashHub — Password Reset Code',
    html: buildEmailHtml('Reset Your Password', body),
  });
}
