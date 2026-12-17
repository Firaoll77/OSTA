import { Suspense } from "react";
import AuthTabs from "../(auth)/AuthTabs";

export default function MemberLoginPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Member sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to access your account.
          </p>
        </div>
        <Suspense fallback={null}>
          <AuthTabs initialTab="login" showRegister={false} />
        </Suspense>
      </div>
    </main>
  );
}
