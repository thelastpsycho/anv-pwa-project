/**
 * Insider One API Service
 * Sends newsletter sign-ups to our own server function (/api/insider-subscribe),
 * which calls Insider One. The Insider One API key lives only on the server.
 */

const SUBSCRIBE_ENDPOINT = '/api/insider-subscribe';

export async function submitEmailToInsider(email: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(SUBSCRIBE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.toLowerCase().trim() }),
    });

    const data = (await response.json().catch(() => null)) as { success?: boolean; message?: string } | null;

    if (!response.ok || !data?.success) {
      return {
        success: false,
        message: data?.message || 'Failed to subscribe. Please try again.',
      };
    }

    return {
      success: true,
      message: data.message || 'Thank you for subscribing! Check your email for confirmation.',
    };
  } catch (error) {
    console.error('Error submitting subscription:', error);
    return {
      success: false,
      message: 'Network error. Please check your connection and try again.',
    };
  }
}

/**
 * Validate email format
 * @param email - Email address to validate
 * @returns boolean indicating if email is valid
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
