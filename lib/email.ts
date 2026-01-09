import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text?: string
) {
  return await transporter.sendMail({
    from: process.env.SMTP_FROM_EMAIL,
    to,
    subject,
    text: text || html.replace(/<[^>]*>/g, ''),
    html,
  })
}

export async function send2FACode(email: string, code: string) {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Admin 2FA Code</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #6366f1;">Admin Login Verification</h2>
          <p>Your one-time verification code is:</p>
          <div style="background: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
            <h1 style="font-size: 32px; letter-spacing: 8px; margin: 0; color: #6366f1;">${code}</h1>
          </div>
          <p style="color: #666; font-size: 14px;">This code will expire in ${process.env.ADMIN_2FA_CODE_EXPIRY_SECONDS || 600} seconds.</p>
          <p style="color: #666; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
        </div>
      </body>
    </html>
  `
  
  return await sendEmail(email, 'Admin Login Verification Code', html)
}

