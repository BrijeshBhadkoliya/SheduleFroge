const nodemailer = require('nodemailer');

const sendOtpEmail = async (toEmail, otp) => {
  const testAccount = await nodemailer.createTestAccount();

  const transporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  const info = await transporter.sendMail({
    from: `"ScheduleForge" <${testAccount.user}>`,
    to: toEmail,
    subject: 'Password Reset OTP - ScheduleForge',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #6C4CF1; margin-bottom: 8px;">ScheduleForge</h2>
        <p style="color: #374151; font-size: 15px;">
          We received a request to reset your password. Use the OTP below to continue:
        </p>
        <div style="background: #F4F6FA; padding: 16px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #6C4CF1;">
            ${otp}
          </span>
        </div>
        <p style="color: #6b7280; font-size: 13px;">
          This OTP is valid for <strong>10 minutes</strong>. If you did not request this, please ignore this email.
        </p>
      </div>
    `,
  });

  console.log('Preview Email URL:', nodemailer.getTestMessageUrl(info));
  return info;
};

module.exports = { sendOtpEmail };