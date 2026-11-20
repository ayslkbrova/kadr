"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Photo } from "@/components/site/photo";
import { Button } from "@/components/ui/button";
import { Tabs, TabPanel } from "@/components/ui/tabs";
import { Tag } from "@/components/ui/chip";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdmin } from "@/components/dashboard/studio-context";
import { buildResultsUrl } from "@/lib/search/params";
import type { AdminActivity, AdminImage, AdminPhotographer, AdminReport } from "@/lib/studio/types";
import { formatAZN } from "@/lib/utils";

type Tab = "overview" | "photographers" | "moderation" | "reports";

interface Data {
  activity: AdminActivity;
  people: AdminPhotographer[];
  queue: AdminImage[];
  reports: AdminReport[];
}

const STATUS_LABEL: Record<AdminPhotographer["status"], string> = {
  pending: "Waiting",
  active: "Active",
  suspended: "Suspended",
};

export function AdminView() {
  const api = useAdmin();
  const [tab, setTab] = useState<Tab>("overview");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [activity, people, queue, reports] = await Promise.all([
        api.activity(),
        api.listPhotographers(),
        api.listImages(),
        api.listReports(),
      ]);
      setData({ activity, people, queue, reports });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load admin data.");
    }
  }, [api]);

  useEffect(() => {
    void load();
  }, [load]);

  /** Runs an action, applies the local change on success, shows the error otherwise. */
  const act = async (fn: () => Promise<void>, apply: (d: Data) => Data) => {
    setError(null);
    try {
      await fn();
      setData((d) => (d ? apply(d) : d));
    } catch (e) {
      setError(e instanceof Error ? e.message : "That action didn't go through.");
    }
  };

  if (!data) {
    return (
      <div className="space-y-6 px-5 py-10 sm:px-10">
        {error ? (
          <>
            <p role="alert" className="text-sm text-safelight">
              {error}
            </p>
            <Button onClick={() => void load()}>Try again</Button>
          </>
        ) : (
          <>
            <Skeleton className="h-10 w-56" />
            <Skeleton className="h-32 w-full" />
          </>
        )}
      </div>
    );
  }

  const applicants = data.people.filter((p) => p.status === "pending");
  const pendingQueue = data.queue.filter((q) => q.status === "pending").length;
  const openReports = data.reports.filter((r) => r.status === "open").length;

  const setPerson = (id: string, status: AdminPhotographer["status"]) =>
    act(
      () => api.setPhotographerStatus(id, status),
      (d) => ({ ...d, people: d.people.map((x) => (x.id === id ? { ...x, status } : x)) }),
    );

  return (
    <div className="px-5 py-10 sm:px-10">
      <h1 className="display-md">Platform</h1>
      <p className="mt-2 text-sm text-graphite">
        {applicants.length} profiles waiting, {pendingQueue} photos to review, {openReports} open reports.
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-safelight">
          {error}
        </p>
      )}

      <Tabs
        className="mt-8"
        label="Admin sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "overview", label: "Activity" },
          { value: "photographers", label: "Photographers", count: applicants.length || undefined },
          { value: "moderation", label: "Moderation", count: pendingQueue || undefined },
          { value: "reports", label: "Reports", count: openReports || undefined },
        ]}
      />

      {tab === "overview" && (
        <TabPanel value="overview" className="pt-8">
          <dl className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-2 xl:grid-cols-4">
            {data.activity.stats.map((a) => (
              <div key={a.label} className="bg-paper p-6">
                <dt className="text-sm text-graphite">{a.label}</dt>
                <dd className="mt-2 font-display text-4xl tabular-nums">{a.value.toLocaleString("en-US")}</dd>
                <dd className="meta mt-1">{a.note}</dd>
              </div>
            ))}
          </dl>
          {api.mode === "demo" && <p className="meta mt-2">Sample figures.</p>}
          <section className="mt-10 max-w-2xl" aria-labelledby="top-q">
            <h2 id="top-q" className="font-display text-2xl">
              Most searched recently
            </h2>
            {data.activity.topQueries.length === 0 ? (
              <p className="mt-4 text-sm text-graphite">No searches yet.</p>
            ) : (
              <ol className="mt-4 divide-y divide-rule border-y border-rule">
                {data.activity.topQueries.map((q, i) => (
                  <li key={q} className="flex items-baseline gap-4 py-3 text-sm">
                    <span className="w-5 tabular-nums text-graphite">{i + 1}</span>
                    <Link href={buildResultsUrl({ q })} className="hover:underline hover:underline-offset-4">
                      {q}
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </TabPanel>
      )}

      {tab === "photographers" && (
        <TabPanel value="photographers" className="space-y-12 pt-8">
          <section aria-labelledby="apps">
            <h2 id="apps" className="font-display text-2xl">
              Waiting for approval
            </h2>
            {applicants.length === 0 ? (
              <p className="mt-4 text-sm text-graphite">No profiles are waiting.</p>
            ) : (
              <ul className="mt-4 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {applicants.map((a) => (
                  <li key={a.id} className="flex gap-4 border border-rule bg-white/50 p-4">
                    <Photo src={a.sample ?? ""} alt={`Sample from ${a.name}`} sizes="96px" className="size-24 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{a.name}</p>
                      <p className="meta">
                        {a.categories || "No shoot types yet"}, {a.district || "no area"}. {a.imageCount} photos. Joined {a.submitted}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" onClick={() => void setPerson(a.id, "active")}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => void setPerson(a.id, "suspended")}>
                          Decline
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="all-p">
            <h2 id="all-p" className="font-display text-2xl">
              All photographers
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-ink text-graphite">
                  <tr>
                    <th className="py-3 pr-4 font-normal">Name</th>
                    <th className="py-3 pr-4 font-normal">Shoots</th>
                    <th className="py-3 pr-4 font-normal">Area</th>
                    <th className="py-3 pr-4 text-right font-normal">From</th>
                    <th className="py-3 pr-4 text-right font-normal">Photos</th>
                    <th className="py-3 pr-4 font-normal">Status</th>
                    <th className="py-3 font-normal">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {data.people.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        {p.slug && p.status === "active" ? (
                          <Link href={`/photographers/${p.slug}`} className="hover:underline">
                            {p.name}
                          </Link>
                        ) : (
                          p.name
                        )}
                      </td>
                      <td className="py-3 pr-4 text-graphite">{p.categories}</td>
                      <td className="py-3 pr-4">{p.district}</td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums">{p.priceFrom ? formatAZN(p.priceFrom) : ""}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{p.imageCount}</td>
                      <td className="py-3 pr-4">
                        <Tag detected={p.status !== "active"}>{STATUS_LABEL[p.status]}</Tag>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant={p.status === "active" ? "ghost" : "outline"}
                          onClick={() => void setPerson(p.id, p.status === "active" ? "suspended" : "active")}
                        >
                          {p.status === "active" ? "Suspend" : "Activate"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </TabPanel>
      )}

      {tab === "moderation" && (
        <TabPanel value="moderation" className="pt-8">
          {data.queue.length === 0 ? (
            <p className="text-sm text-graphite">No photos are waiting for review.</p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {data.queue.map((m) => (
                <li key={m.id} className={m.status !== "pending" ? "opacity-50" : ""}>
                  <Photo src={m.src} alt={`Upload by ${m.photographer}`} sizes="(max-width:640px) 100vw, 25vw" className="aspect-[4/5]" />
                  <p className="mt-3 text-sm font-medium">{m.photographer}</p>
                  <p className="meta">Uploaded {m.uploaded}</p>
                  <p className="mt-1 text-sm">{m.note}</p>
                  {m.status === "pending" ? (
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          void act(
                            () => api.setImageStatus(m.id, "approved"),
                            (d) => ({ ...d, queue: d.queue.map((x) => (x.id === m.id ? { ...x, status: "approved" } : x)) }),
                          )
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() =>
                          void act(
                            () => api.setImageStatus(m.id, "removed"),
                            (d) => ({ ...d, queue: d.queue.map((x) => (x.id === m.id ? { ...x, status: "removed" } : x)) }),
                          )
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <Tag className="mt-3">{m.status === "approved" ? "Approved" : "Removed"}</Tag>
                  )}
                </li>
              ))}
            </ul>
          )}
        </TabPanel>
      )}

      {tab === "reports" && (
        <TabPanel value="reports" className="pt-8">
          {data.reports.length === 0 ? (
            <p className="text-sm text-graphite">No reports.</p>
          ) : (
            <ul className="max-w-3xl space-y-4">
              {data.reports.map((r) => (
                <li key={r.id} className="border border-rule bg-white/50 p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <p className="font-medium">{r.target}</p>
                    <Tag detected={r.status === "open"}>
                      {r.status === "open" ? "Open" : r.status === "resolved" ? "Resolved" : "Dismissed"}
                    </Tag>
                  </div>
                  <p className="mt-2 text-sm">&ldquo;{r.reason}&rdquo;</p>
                  <p className="meta mt-2">
                    Reported by {r.reporter} on {r.created}
                  </p>
                  {r.status === "open" && (
                    <div className="mt-4 flex gap-2">
                      {(["resolved", "dismissed"] as const).map((s) => (
                        <Button
                          key={s}
                          size="sm"
                          variant={s === "resolved" ? "primary" : "outline"}
                          onClick={() =>
                            void act(
                              () => api.setReportStatus(r.id, s),
                              (d) => ({ ...d, reports: d.reports.map((x) => (x.id === r.id ? { ...x, status: s } : x)) }),
                            )
                          }
                        >
                          {s === "resolved" ? "Mark resolved" : "Dismiss"}
                        </Button>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </TabPanel>
      )}
    </div>
  );
}
