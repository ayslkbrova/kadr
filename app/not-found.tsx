import Link from "next/link";
import { Logo } from "@/components/site/logo";

export default function NotFound() {
  return (
    <main id="main" className="container-wide flex min-h-dvh flex-col justify-center gap-8 py-24">
      <Logo />
      <h1 className="display-lg max-w-2xl">This frame is empty.</h1>
      <p className="max-w-md text-graphite">The page you opened doesn't exist or has moved.</p>
      <div className="flex gap-3">
        <Link href="/" className="inline-flex h-11 items-center rounded-sm bg-ink px-5 text-sm text-paper">
          Go to the home page
        </Link>
        <Link href="/search" className="inline-flex h-11 items-center rounded-sm border border-ink px-5 text-sm">
          Search by look
        </Link>
      </div>
    </main>
  );
}
