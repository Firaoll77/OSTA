import AuthTabs from "../(auth)/AuthTabs";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <AuthTabs initialTab="login" />
      </div>
    </main>
  );
}
