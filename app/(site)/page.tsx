import Logo from "@/app/components/Logo";

import AuthForm from "./components/AuthForm";
import Daybreak from "./components/Daybreak";

export default function Home() {
  return (
    <div className="min-h-full grid lg:grid-cols-2 grid-rows-[170px_1fr] lg:grid-rows-1">
      <div className="relative overflow-hidden lg:order-2">
        <Daybreak />
      </div>
      <main className="flex flex-col justify-center px-6 sm:px-12 py-10">
        <div className="w-full max-w-[420px] mx-auto">
          <p className="flex items-center gap-3 text-lg font-bold mb-10">
            <Logo className="w-9 h-9" />
            Live Messenger
          </p>
          <AuthForm />
        </div>
      </main>
    </div>
  );
}
