import { randomInt } from 'crypto';

export const generateOTP = (length = 4) => {
  const otpLength = Number.isInteger(length) && length > 0 ? length : 4;
  let otp = '';

  for (let i = 0; i < otpLength; i += 1) {
    otp += randomInt(0, 10).toString();
  }

  return otp;
};