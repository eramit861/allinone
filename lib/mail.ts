import nodemailer from "nodemailer";
import { siteConfig } from "@/data/site";

export function enquiryMailbox() {
  return siteConfig.email;
}

export function smtpPassword() {
  return process.env.SMTP_PASSWORD?.trim() ?? "";
}

export function createMailTransport() {
  const port = Number(process.env.SMTP_PORT ?? "465");
  const password = smtpPassword();

  if (!password) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.hostinger.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER ?? enquiryMailbox(),
      pass: password,
    },
  });
}
