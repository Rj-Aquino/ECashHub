import dotenv from 'dotenv';
dotenv.config();

const VONAGE_API_KEY = process.env.VONAGE_API_KEY;
const VONAGE_API_SECRET = process.env.VONAGE_API_SECRET;
const VONAGE_FROM_NUMBER = process.env.VONAGE_FROM_NUMBER || 'ECashHub';

/**
 * Normalizes phone numbers to standard E.164 without leading '+' or symbols
 * for Vonage API requirements (e.g. +639123456789 -> 639123456789)
 */
function formatForVonage(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

/**
 * Sends an SMS message using the Vonage SMS API.
 */
export async function sendSms(to: string, text: string): Promise<boolean> {
  const normalizedTo = formatForVonage(to);

  // If credentials are not present, log to console and return mock success
  if (!VONAGE_API_KEY || !VONAGE_API_SECRET) {
    console.log(`[Vonage SMS (Mock)] Send to ${to} (${normalizedTo}): "${text}"`);
    return true;
  }

  try {
    console.log(`[Vonage SMS] Sending message to ${normalizedTo}...`);

    const response = await fetch('https://rest.nexmo.com/sms/json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: VONAGE_API_KEY,
        api_secret: VONAGE_API_SECRET,
        to: normalizedTo,
        from: VONAGE_FROM_NUMBER,
        text: text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Vonage SMS] Failed response (${response.status}): ${errorText}`);
      return false;
    }

    const resData: any = await response.json();
    const messageStatus = resData.messages?.[0]?.status;

    if (messageStatus === '0') {
      console.log(`[Vonage SMS] Successfully sent message to ${normalizedTo}. Message ID: ${resData.messages[0]['message-id']}`);
      return true;
    } else {
      const errorText = resData.messages?.[0]?.['error-text'] || 'Unknown error';
      console.error(`[Vonage SMS] Send error (Status ${messageStatus}): ${errorText}`);
      return false;
    }
  } catch (error) {
    console.error('[Vonage SMS] Exception during send:', error);
    return false;
  }
}
