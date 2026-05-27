import dotenv from 'dotenv';
dotenv.config();

const SMS_API_KEY = process.env.SMS_API_KEY;

/**
 * Sends an SMS message using the SMS API PH.
 */
export async function sendSms(to: string, text: string): Promise<boolean> {
  // If API key is not present, log to console and return mock success
  if (!SMS_API_KEY || SMS_API_KEY === 'YOUR_SMS_API_KEY') {
    console.log(`[SMS API PH (Mock)] Send to ${to}: "${text}"`);
    return true;
  }

  try {
    console.log(`[SMS API PH] Sending message to ${to}...`);

    const response = await fetch('https://smsapiph.onrender.com/api/v1/send/sms', {
      method: 'POST',
      headers: {
        'x-api-key': SMS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipient: to,
        message: text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[SMS API PH] Failed response (${response.status}): ${errorText}`);
      return false;
    }

    const resData: any = await response.json();
    console.log(`[SMS API PH] Successfully sent message to ${to}:`, resData);
    return true;
  } catch (error) {
    console.error('[SMS API PH] Exception during send:', error);
    return false;
  }
}
