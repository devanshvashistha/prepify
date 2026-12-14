import type { NextConfig } from "next";
import { readEnv } from "./src/validation/env";

const { TEAM_AUTH_ORIGIN } = readEnv(process.env);

const config: NextConfig = {
  async redirects() {
    if (!TEAM_AUTH_ORIGIN) return [];
    return ["/register", "/resend-verification", "/forgot-password"].map(source => ({
      source, destination: TEAM_AUTH_ORIGIN + source, permanent: false,
    }));
  },
  // Prevent Next.js from appending generated instructions to AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["@prisma/adapter-mariadb", "mariadb", "nodemailer"],
};

export default config;
