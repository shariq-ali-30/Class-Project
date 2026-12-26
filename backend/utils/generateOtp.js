
import bcrypt from "bcryptjs";
import { randomInt } from "crypto";

export const generateOTP = () => {
  return randomInt(100000, 1000000).toString();
};

export const hashOTP = (otp) => {
  return bcrypt.hashSync(otp, 10);
};

export const verifyOTP = (otp, hashedOTP) => {
  return bcrypt.compareSync(otp, hashedOTP);
};

export const getOTPExpiry = () => {
  const minutes = Number(process.env.OTP_EXPIRES_MINUTES || 5);

  return new Date(Date.now() + minutes * 60 * 1000);
};
