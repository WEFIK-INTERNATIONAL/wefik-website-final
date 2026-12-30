import { isSupabaseConfigured } from "@/lib/auth/server";
import LoginClient from "./LoginClient";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <div className="p-4 sm:p-6 md:p-8">
      <LoginClient configured={isSupabaseConfigured()} />
    </div>
  );
}
