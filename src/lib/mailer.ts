import nodemailer from 'nodemailer';
import { ORG_NAME, SITE_URL } from '@/lib/seo';
import type { AdminRole } from '@/types';

export interface AdminInviteMailResult {
  sent: boolean;
  provider?: 'resend' | 'smtp';
  reason?: string;
  previewText: string;
}

export async function sendAdminAccessEmail(params: {
  toEmail: string;
  name: string;
  password: string;
  role: AdminRole;
  addedBy: string;
}): Promise<AdminInviteMailResult> {
  const adminUrl = `${SITE_URL}/admin`;
  const roleLabel = params.role === 'super_admin' ? 'Super Admin' : 'Admin';
  const subject = `You Got Admin Access — ${ORG_NAME}`;

  const previewText = [
    `Namaste ${params.name},`,
    ``,
    `Congratulations! You got Admin Access (${roleLabel}) to the ${ORG_NAME} (AnnSeva) Portal.`,
    ``,
    `Admin Login URL: ${adminUrl}`,
    `Email: ${params.toEmail}`,
    `Password / Passcode: ${params.password}`,
    `Granted by: ${params.addedBy}`,
    ``,
    `Please sign in and keep your credentials secure.`,
    `— ${ORG_NAME}`,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #ea580c, #f97316); color: #ffffff; padding: 24px 28px;">
        <p style="margin: 0 0 6px; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; opacity: 0.9;">Admin Access Granted</p>
        <h1 style="margin: 0; font-size: 22px;">${ORG_NAME}</h1>
      </div>
      <div style="padding: 28px; color: #0f172a; line-height: 1.6;">
        <p style="margin-top: 0;">Namaste <strong>${params.name}</strong>,</p>
        <p>You have got <strong>${roleLabel}</strong> access to manage donations, surplus food verification, expense proofs, and volunteers on the AnnSeva platform.</p>
        <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 16px 18px; margin: 20px 0;">
          <p style="margin: 0 0 8px;"><strong>Portal URL:</strong> <a href="${adminUrl}" style="color: #ea580c;">${adminUrl}</a></p>
          <p style="margin: 0 0 8px;"><strong>Login Email:</strong> ${params.toEmail}</p>
          <p style="margin: 0 0 8px;"><strong>Passcode:</strong> <code style="background: #ffffff; padding: 2px 8px; border-radius: 6px; border: 1px solid #fdba74;">${params.password}</code></p>
          <p style="margin: 0;"><strong>Role:</strong> ${roleLabel}</p>
        </div>
        <p style="font-size: 13px; color: #475569;">Access granted by ${params.addedBy}. Keep this passcode confidential.</p>
        <a href="${adminUrl}" style="display: inline-block; margin-top: 8px; background: #ea580c; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 22px; border-radius: 10px;">Open Admin Portal</a>
      </div>
    </div>
  `;

  // 1. Resend REST API (if RESEND_API_KEY is configured)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const from =
        process.env.SMTP_FROM?.trim() || `${ORG_NAME} <onboarding@resend.dev>`;
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [params.toEmail],
          subject,
          text: previewText,
          html,
        }),
      });
      if (res.ok) {
        return { sent: true, provider: 'resend', previewText };
      }
      const errText = await res.text();
      return { sent: false, provider: 'resend', reason: errText, previewText };
    } catch (err) {
      return {
        sent: false,
        provider: 'resend',
        reason: err instanceof Error ? err.message : 'Resend request failed',
        previewText,
      };
    }
  }

  // 2. Nodemailer SMTP (if SMTP_USER and SMTP_PASS are configured)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (!smtpUser || !smtpPass) {
    return {
      sent: false,
      reason:
        'SMTP_PASS (e.g. Gmail App Password) or RESEND_API_KEY is not configured in environment variables yet.',
      previewText,
    };
  }

  try {
    const port = Number(process.env.SMTP_PORT || '465');
    const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const from = process.env.SMTP_FROM?.trim() || `${ORG_NAME} <${smtpUser}>`;
    await transporter.sendMail({
      from,
      to: params.toEmail,
      subject,
      text: previewText,
      html,
    });

    return { sent: true, provider: 'smtp', previewText };
  } catch (err) {
    return {
      sent: false,
      provider: 'smtp',
      reason: err instanceof Error ? err.message : 'SMTP delivery failed',
      previewText,
    };
  }
}
