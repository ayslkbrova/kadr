"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, X } from "lucide-react";
import { Logo } from "./logo";
import { useFavorites } from "@/lib/store/favorites";
import { signOut, useViewer } from "@/lib/supabase/use-viewer";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/search", label: "Search by look" },
  { href: "/search/results", label: "Photographers" },
  { href: "/auth?role=photographer", label: "For photographers" },
];

export function Header() {
  const pathname = usePathname();
  const { ids } = useFavorites();
  const [open, setOpen] = useState(false);
  const viewer = useViewer();
  const router = useRouter();
  const signedIn = viewer.status === "signed-in";
  const studioLink = signedIn
    ? viewer.role === "admin"
      ? { href: "/admin", label: "Admin" }
      : viewer.role === "photographer"
        ? { href: "/dashboard", label: "Studio" }
        : null
    : null;
  const doSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => {
    const base = href.split("?")[0];
    return base === "/search" ? pathname === "/search" : pathname.startsWith(base);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule/70 bg-paper/90 backdrop-blur-md">
      <div className="container-wide flex h-16 items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={cn(
                "text-sm transition-colors",
                isActive(n.href) ? "text-ink" : "text-graphite hover:text-ink",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/search"
            aria-label="Search"
            className="grid size-11 place-items-center rounded-full text-ink hover:bg-ink/5 md:hidden"
          >
            <Search className="size-5" />
          </Link>
          <Link
            href="/favorites"
            className="relative flex h-11 items-center gap-2 rounded-full px-3 text-sm text-ink hover:bg-ink/5"
            aria-label={`Saved photographers, ${ids.length}`}
          >
            <Heart className={cn("size-[18px]", ids.length && "fill-safelight text-safelight")} />
            <span className="hidden tabular-nums sm:inline">Saved {ids.length > 0 && `(${ids.length})`}</span>
          </Link>
          {studioLink && (
            <Link
              href={studioLink.href}
              className="ml-1 hidden h-10 items-center rounded-sm px-3 text-sm text-ink hover:bg-ink/5 md:inline-flex"
            >
              {studioLink.label}
            </Link>
          )}
          {signedIn ? (
            <button
              type="button"
              onClick={doSignOut}
              className="ml-2 hidden h-10 items-center rounded-sm border border-ink px-4 text-sm transition-colors hover:bg-ink hover:text-paper md:inline-flex"
            >
              Sign out
            </button>
          ) : (
            <Link
              href="/auth"
              className="ml-2 hidden h-10 items-center rounded-sm border border-ink px-4 text-sm transition-colors hover:bg-ink hover:text-paper md:inline-flex"
            >
              Sign in
            </Link>
          )}
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full hover:bg-ink/5 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-rule bg-paper md:hidden">
          <ul className="container-wide py-4">
            {[...NAV, { href: "/favorites", label: "Saved" }, ...(studioLink ? [studioLink] : []), ...(signedIn ? [] : [{ href: "/auth", label: "Sign in" }])].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block py-3 font-display text-2xl">
                  {n.label}
                </Link>
              </li>
            ))}
            {signedIn && (
              <li>
                <button type="button" onClick={doSignOut} className="block py-3 font-display text-2xl">
                  Sign out
                </button>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
