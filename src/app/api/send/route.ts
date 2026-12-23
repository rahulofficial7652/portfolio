import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';
import { getSiteConfig } from '@/lib/portfolio-service';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '@/lib/rate-limit';

const CONTACT_NS = 'contact-form';
const CONTACT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const CONTACT_MAX_REQUESTS = 5;

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateCheck = checkRateLimit(CONTACT_NS, clientIp, CONTACT_MAX_REQUESTS);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many messages sent. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      console.error('[POST /api/send] RESEND_API_KEY is not configured.');
      return NextResponse.json(
        { error: 'Email service is temporarily unavailable.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please check your input and try again.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    recordRateLimitHit(CONTACT_NS, clientIp, CONTACT_WINDOW_MS);

    const { name, email, message } = parsed.data;
    const siteConfig = await getSiteConfig();
    const toEmail =
      process.env.CONTACT_TO_EMAIL?.trim() ||
      siteConfig.contactEmail?.trim() ||
      'rahulofficial7652@gmail.com';
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL?.trim() ||
      'Portfolio Contact Form <onboarding@resend.dev>';

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
    const safeSubject = stripHeaderBreaks(`New Portfolio Message from ${name}`);

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      subject: safeSubject,
      replyTo: stripHeaderBreaks(email),
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
          <h2 style="margin-bottom: 12px;">New Message from Portfolio</h2>
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Message:</strong></p>
          <p style="padding: 12px; background: #f3f4f6; border-radius: 8px;">${safeMessage}</p>
        </div>
      `,
    });

    if (error) {
      console.error('[POST /api/send] Resend API error:', error);
      return NextResponse.json(
        { error: 'Unable to send message right now. Please try again later.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, id: data?.id ?? null }, { status: 200 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Malformed JSON payload.' }, { status: 400 });
    }
    console.error('[POST /api/send] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error.' },
      { status: 500 }
    );
  }
}
