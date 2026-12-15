"use client";

import { SmokeyBackground, LoginForm } from "@/components/ui/login-form";

export default function LoginPage() {
  return (
    <main className="relative w-full min-h-screen overflow-hidden bg-gray-900">
      <SmokeyBackground backdropBlurAmount="md" className="absolute inset-0" />
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-4">
        <LoginForm />
      </div>
    </main>
  );
}
