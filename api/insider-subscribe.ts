/**
 * Server-side proxy for the Insider One user upsert API.
 *
 * The Insider One API key must never reach the browser, so the guest app
 * calls this function and this function calls Insider One. The key is read
 * from the INSIDER_API_TOKEN environment variable, set in Vercel.
 * Do NOT give it a VITE_ prefix: Vite would bundle it into the public site.
 */

const INSIDER_ENDPOINT = 'https://unification.useinsider.com/api/user/v1/upsert';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request): Promise<Response> {
  const token = process.env.INSIDER_API_TOKEN;
  const partnerName = process.env.INSIDER_PARTNER_NAME || 'anvayaprod';

  if (!token) {
    console.error('INSIDER_API_TOKEN is not set');
    return json(500, { success: false, message: 'Subscription is unavailable right now. Please try again later.' });
  }

  let email = '';
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === 'string' ? body.email.toLowerCase().trim() : '';
  } catch {
    return json(400, { success: false, message: 'Invalid request.' });
  }

  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return json(400, { success: false, message: 'Please enter a valid email address.' });
  }

  const payload = {
    skip_hook: false,
    users: [
      {
        identifiers: { email },
        attributes: {
          email_optin: true,
          gdpr_optin: true,
          custom: { lead_source: ['anvaya-app'] },
        },
        events: [{ event_name: 'newsletter_subscribed', timestamp: new Date().toISOString() }],
      },
    ],
  };

  try {
    const response = await fetch(INSIDER_ENDPOINT, {
      method: 'POST',
      headers: {
        'X-PARTNER-NAME': partnerName,
        'X-REQUEST-TOKEN': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('Insider One HTTP error', response.status);
      return json(502, { success: false, message: 'Failed to subscribe. Please try again.' });
    }

    const data = (await response.json()) as {
      data?: { fail?: { count?: number; errors?: Record<string, string[]> } };
    };

    if (data.data?.fail?.count && data.data.fail.count > 0) {
      console.error('Insider One errors:', data.data.fail.errors);
      return json(502, { success: false, message: 'Failed to subscribe. Please try again.' });
    }

    return json(200, {
      success: true,
      message: 'Thank you for subscribing! Check your email for confirmation.',
    });
  } catch (error) {
    console.error('Error calling Insider One:', error);
    return json(502, { success: false, message: 'Failed to subscribe. Please try again.' });
  }
}
