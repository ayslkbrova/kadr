import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPanel } from "@/components/auth/auth-panel";
import { Logo } from "@/components/site/logo";
import { Photo } from "@/components/site/photo";
import { getImage } from "@/lib/data/portfolio";

export const metadata: Metadata = { title: "Sign in" };

const SIDE = getImage("i3-1")!;

export default function AuthPage() {
  return (
    <main id="main" className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden bg-ink lg:block">
        <Photo src={SIDE.src} alt={SIDE.alt} sizes="50vw" priority className="absolute inset-0" />
        <p className="absolute bottom-6 left-6 rounded-sm bg-ink/60 px-3 py-2 text-xs text-paper backdrop-blur-sm">
          Sample frame, Nigar Huseynova
        </p>
      </div>
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <Suspense>
            <AuthPanel />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
