import "server-only";
import { readEnv } from "@/validation/env";

export const env = readEnv(process.env);
