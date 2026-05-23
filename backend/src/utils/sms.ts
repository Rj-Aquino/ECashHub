// Stub for SMS Gateway
// In a real application, you would integrate Semaphore, Twilio, or another SMS provider here.

export async function sendOtpSms(mobileNumber: string, otp: string): Promise<void> {
  // TODO: Integrate actual SMS provider
  console.log('=============================================');
  console.log(`[SMS STUB] Sending OTP to ${mobileNumber}`);
  console.log(`[SMS STUB] Your ECashHub verification code is: ${otp}`);
  console.log('=============================================');
}

export async function sendPasswordResetSms(mobileNumber: string, otp: string): Promise<void> {
  // TODO: Integrate actual SMS provider
  console.log('=============================================');
  console.log(`[SMS STUB] Sending Password Reset to ${mobileNumber}`);
  console.log(`[SMS STUB] Your ECashHub password reset code is: ${otp}`);
  console.log('=============================================');
}
