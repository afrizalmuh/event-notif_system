import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "9000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri:
    process.env.MONGODB_URI ||
    "mongodb://admin:password123@localhost:27017/event_notif?authSource=admin",
  jwt: {
    secret:
      process.env.JWT_SECRET ||
      "8b5f922765349e5d790d0b74108849b27a69622d0d0f507b99c0d12e2c88d8b1",
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  },
  smtp: {
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    user: process.env.SMTP_USER || "", // fill this config with Ethereal credentials user
    pass: process.env.SMTP_PASS || "", // fill this config with Ethereal credentials pass
    from: process.env.SMTP_FROM || "No Reply <noreply@example.com>",
  },
};
