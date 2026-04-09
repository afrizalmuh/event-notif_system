import nodemailer from "nodemailer";
import { config } from "../config";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const createTransporter = () => {
  console.log("CONFIG => ", config);
  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass,
    },
  });
};

export const sendEmail = async (
  options: EmailOptions,
): Promise<{ success: boolean; info?: string; error?: string }> => {
  try {
    const transporter = createTransporter();

    const info = await transporter.sendMail({
      from: config.smtp.from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    console.log(`Email sent: ${info.messageId}`);

    // Log Ethereal preview URL if available
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`Preview URL: ${previewUrl}`);
    }

    return { success: true, info: info.messageId };
  } catch (error) {
    const errMsg =
      error instanceof Error ? error.message : "Unknown email error";
    console.error(`Email send failed: ${errMsg}`);
    return { success: false, error: errMsg };
  }
};

export const buildEventEmailHtml = (event: {
  email: string;
  date: Date | string;
  description: string;
}): string => {
  const formattedDate =
    event.date instanceof Date
      ? event.date.toISOString().split("T")[0]
      : event.date;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Event Notification</title>
      <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; }
        .body { padding: 30px; }
        .field { margin-bottom: 20px; }
        .field label { display: block; font-size: 12px; font-weight: bold; color: #888; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
        .field p { margin: 0; font-size: 16px; color: #333; }
        .footer { background: #f9f9f9; padding: 20px; text-align: center; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Hi Salam kenal</h1>
        </div>
        <div class="body">
          <p>You have a new event scheduled. Here are the details:</p>
          <div class="field">
            <label>Email</label>
            <p>${event.email}</p>
          </div>
          <div class="field">
            <label>Date</label>
            <p>${formattedDate}</p>
          </div>
          <div class="field">
            <label>Description</label>
            <p>${event.description}</p>
          </div>
        </div>
        <div class="footer">
          <p>This is an automated notification. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
