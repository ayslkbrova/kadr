import Link from "next/link";
import { Logo } from "./logo";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const COLUMNS = [
  {
    title: "Clients",
    links: [
      { href: "/search", label: "Search by look" },
      { href: "/search/results", label: "All photographers" },
      { href: "/favorites", label: "Saved" },
    ],
  },
  {
    title: "Photographers",
    links: [
      { href: "/auth?role=photographer", label: "Join Kadr" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/dashboard/portfolio", label: "Portfolio" },
    ],
  },
  {
    title: "Platform",
  links: [{ href: "/admin", label: isSupabaseConfigured ? "Admin" : "Admin (demo)" }],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto bg-caspian text-paper">
      <div className="container-wide grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-sm space-y-4">
          <Logo inverse />
          <p className="text-sm text-caspian-light">
            Find a photographer in Baku by the look you want: the light, the colour, the mood.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <h2 className="mb-4 font-sans text-sm font-semibold text-paper">{c.title}</h2>
            <ul className="space-y-2.5">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-caspian-light transition-colors hover:text-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-wide flex flex-wrap justify-between gap-4 border-t border-white/10 py-6 text-xs text-caspian-light">
        <p>© 2026 Kadr. Baku, Azerbaijan.</p>
        <p>Sample photographs courtesy of Unsplash photographers.</p>
      </div>
    </footer>
  );
}
