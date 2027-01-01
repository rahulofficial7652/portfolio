import crypto from 'node:crypto';
import { Resend } from 'resend';
import { connectDB } from '@/lib/db';
import { logDetailedServerError } from '@/lib/error-logger';
import { AdminMagicTokenModel } from '@/models/AdminMagicToken';

const MAGIC_LINK_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAGIC_LINK_COOLDOWN_MS = 60 * 1000; // 1 minute cooldown against duplicate emails
export const DEFAULT_ADMIN_MAGIC_LINK_EMAIL = 'rahulofficial7652@gmail.com';

export function hashMagicToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function isValidMagicTokenFormat(rawToken: string): boolean {
  return /^[a-f0-9]{64}$/.test(rawToken);
}

/**
 * Resolves the public origin safely for constructing the magic link URL.
 */
export function resolveBaseOrigin(request: Request): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.APP_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // Fall back to request headers below if configured URL is malformed
    }
  }

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();

  if (host) {
    const isLocal =
      host.startsWith('localhost') || host.startsWith('127.0.0.1') || host.startsWith('[::1]');
    const protocol =
      forwardedProto === 'http' || forwardedProto === 'https'
        ? forwardedProto
        : isLocal
        ? 'http'
        : 'https';
    try {
      return new URL(`${protocol}://${host}`).origin;
    } catch {
      // Fall back to request.url
    }
  }

  return new URL(request.url).origin;
}

/**
 * Creates a single-use random magic link token (stored hashed in MongoDB),
 * emails it exclusively to the configured admin email via Resend, and logs
 * the success/link only on the server terminal.
 */
export async function createAndSendAdminMagicLink(
  adminEmail: string,
  request: Request
): Promise<void> {
  const normalizedEmail = adminEmail.trim().toLowerCase();
  await connectDB();

  // Prevent flooding the admin inbox if submitted repeatedly within 60 seconds
  const recentToken = await AdminMagicTokenModel.findOne({
    email: normalizedEmail,
    used: false,
    createdAt: { $gt: new Date(Date.now() - MAGIC_LINK_COOLDOWN_MS) },
  })
    .select('_id createdAt')
    .lean();

  if (recentToken) {
    console.log(
      `\n[ADMIN AUTH] Valid credentials received for ${normalizedEmail}, ` +
        `but a magic link was already generated less than 60s ago — skipped duplicate email.\n`
    );
    return;
  }

  // Invalidate any previous unused tokens for this admin email
  await AdminMagicTokenModel.updateMany(
    { email: normalizedEmail, used: false },
    { $set: { used: true } }
  );

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashMagicToken(rawToken);
  const expiresAt = new Date(Date.now() + MAGIC_LINK_TTL_MS);

  await AdminMagicTokenModel.create({
    tokenHash,
    email: normalizedEmail,
    used: false,
    expiresAt,
  });

  const origin = resolveBaseOrigin(request);
  const verifyUrl = `${origin}/api/admin/verify?token=${rawToken}`;

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipientEmail =
    process.env.ADMIN_NOTIFY_EMAIL?.trim().toLowerCase() ||
    DEFAULT_ADMIN_MAGIC_LINK_EMAIL;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || 'Admin Access <onboarding@resend.dev>';

  let emailStatus = 'SKIPPED (RESEND_API_KEY not configured)';

  if (apiKey) {
    try {
      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: [recipientEmail],
        subject: 'Your Admin Panel Access Link',
        text:
          `A valid admin login attempt was detected.\n\n` +
          `Click this one-time link within 10 minutes to open your Admin Panel:\n${verifyUrl}\n\n` +
          `If this wasn't you, ignore this email — no session has been created.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; color: #111827;">
            <h2 style="margin: 0 0 12px; font-size: 20px;">Admin Panel Access Request</h2>
            <p style="margin: 0 0 20px; color: #4b5563; line-height: 1.6;">
              Valid admin credentials were entered. Click the button below within <strong>10 minutes</strong> to open your Admin Panel. This link works only once.
            </p>
            <a href="${verifyUrl}" style="display: inline-block; padding: 12px 22px; background: #4f46e5; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">
              Open Admin Panel
            </a>
            <p style="margin: 20px 0 8px; font-size: 12px; color: #6b7280;">
              Or copy this link into your browser:
            </p>
            <p style="margin: 0; font-size: 12px; word-break: break-all; color: #374151;">
              ${verifyUrl}
            </p>
            <hr style="margin: 24px 0; border: none; border-top: 1px solid #e5e7eb;" />
            <p style="margin: 0; font-size: 12px; color: #9ca3af;">
              If you did not request this login, you can safely ignore this email.
            </p>
          </div>
        `,
      });

      if (error) {
        emailStatus = `FAILED (${error.message})`;
        logDetailedServerError('ADMIN MAGIC LINK EMAIL', error, { to: recipientEmail });
      } else {
        emailStatus = `SENT (id: ${data?.id ?? 'ok'})`;
      }
    } catch (error) {
      emailStatus = 'FAILED (exception)';
      logDetailedServerError('ADMIN MAGIC LINK EMAIL', error, { to: recipientEmail });
    }
  }

  const divider = '═'.repeat(64);
  console.log(
    `\n${divider}\n` +
      `[ADMIN AUTH SUCCESS] ${new Date().toISOString()}\n` +
      `Login Email : ${normalizedEmail}\n` +
      `Sent To     : ${recipientEmail}\n` +
      `Email Status: ${emailStatus}\n` +
      `Expires At  : ${expiresAt.toISOString()} (10 min, single-use)\n` +
      `Magic Link  : ${verifyUrl}\n` +
      `Frontend UI : Returned generic 401 error (stealth mode)\n` +
      `${divider}\n`
  );
}
