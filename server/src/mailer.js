import nodemailer from 'nodemailer';

// Enquiries are emailed to the company. Configure SMTP in server/.env (see .env.example).
// Without SMTP settings the message is printed in the server log so nothing is silently lost in development.
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_TO, MAIL_FROM } = process.env;

let transporter = null;
if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export async function sendMail({ subject, text, replyTo }) {
  const to = MAIL_TO || 'bethel.realestate@gmail.com';
  if (!transporter) {
    console.log(`\n[mail - SMTP not configured, logged only]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  await transporter.sendMail({ from: MAIL_FROM || SMTP_USER, to, replyTo, subject, text });
}
