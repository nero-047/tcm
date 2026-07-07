import "dotenv/config";
import { Worker } from "bullmq";
import { createTransport } from "nodemailer";

const redisUrl = new URL(process.env.REDIS_URL ?? "redis://localhost:6379");
const connection = {
  host: redisUrl.hostname,
  port: Number(redisUrl.port) || 6379,
};

const transporter = createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const emailWorker = new Worker(
  "email",
  async (job) => {
    const { to, subject, html } = job.data;
    await transporter.sendMail({
      from: process.env.SMTP_FROM ?? "noreply@crm.app",
      to,
      subject,
      html,
    });
    console.log(`Email sent to ${to}: ${subject}`);
  },
  { connection, concurrency: Number(process.env.WORKER_CONCURRENCY) || 5 },
);

console.log("Worker started. Listening for jobs...");

process.on("SIGTERM", async () => {
  await emailWorker.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  await emailWorker.close();
  process.exit(0);
});
