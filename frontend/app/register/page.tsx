import { Suspense } from "react";
import AuthTabs from "../(auth)/AuthTabs";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Suspense fallback={null}>
          <AuthTabs initialTab="register" />
        </Suspense>
      </div>
    </main>
  );
}
