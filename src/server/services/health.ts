import { pingDatabase } from "@/server/repositories/health";

export async function checkDatabase() {
  try {
    await pingDatabase();
    return "connected";
  } catch {
    return "unavailable";
  }
}
