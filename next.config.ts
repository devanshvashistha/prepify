import type { NextConfig } from "next";
import { readEnv } from "./src/validation/env";

readEnv(process.env);

const config: NextConfig = {
  // Prevent Next.js from appending generated instructions to AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["@prisma/adapter-mariadb", "mariadb", "nodemailer"],
};

export default config;
