"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/lib/supabase/use-viewer";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { Photo } from "@/components/site/photo";
import { cn } from "@/lib/utils";

export interface StudioNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Working layout for photographer and admin areas: quiet sidebar, wide canvas. */
export function StudioShell({
  nav,
  title,
  user,
  live = false,
  children,
}: {
  live?: boolean;
  nav: StudioNavItem[];
  title: string;
  user: { name: string; role: string; avatar?: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="border-b border-rule bg-paper-deep lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5 lg:block">
          <Logo />
          <p className="meta lg:mt-2">{title}</p>
        </div>
        <nav aria-label={title} className="overflow-x-auto px-3 pb-3 lg:flex-1 lg:pb-0">
          <ul className="flex gap-1 lg:flex-col">
            {nav.map((n) => {
              const active = n.href === pathname;
              const Icon = n.icon;
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-3 whitespace-nowrap rounded-sm px-3 text-sm transition-colors",
                      active ? "bg-ink text-paper" : "text-ink hover:bg-ink/5",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden border-t border-rule p-5 lg:block">
          <div className="flex items-center gap-3">
            {user.avatar && <Photo src={user.avatar} alt="" sizes="40px" className="size-10 shrink-0 rounded-full" />}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium" title={user.name}>{user.name}</p>
              <p className="meta">{user.role}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center gap-2 text-xs text-graphite hover:text-ink">
              <ArrowLeft className="size-3.5" /> Back to Kadr
            </Link>
            {live && (
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  router.push("/");
                  router.refresh();
                }}
                className="text-xs text-graphite underline underline-offset-2 hover:text-ink"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </aside>
      <main id="main" className="min-w-0">
        {!live && (
          <p className="bg-ink px-5 py-2 text-xs text-paper sm:px-10">
            Demo workspace: sample data, changes are kept only until you leave the page.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
