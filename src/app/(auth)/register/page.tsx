import { AuthForm } from "@/components/auth-form";
import { redirectAuthenticated } from "@/server/services/access";

export default async function Page() {
  await redirectAuthenticated();
  return <AuthForm mode="register" />;
}
