"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/site/photo";
import { Button } from "@/components/ui/button";
import { Tabs, TabPanel } from "@/components/ui/tabs";
import { Tag } from "@/components/ui/chip";
import { PHOTOGRAPHERS, categoryLabel } from "@/lib/data/photographers";
import { imagesFor } from "@/lib/data/portfolio";
import {
  ACTIVITY,
  APPLICANTS,
  MODERATION_QUEUE,
  REPORTS,
  TOP_QUERIES,
  type Applicant,
  type ModerationItem,
  type Report,
} from "@/lib/data/activity";
import type { Photographer } from "@/lib/types";
import { buildResultsUrl } from "@/lib/search/params";
import { formatAZN } from "@/lib/utils";

type Tab = "overview" | "photographers" | "moderation" | "reports";

export function AdminView() {
  const [tab, setTab] = useState<Tab>("overview");
  const [people, setPeople] = useState<Photographer[]>(PHOTOGRAPHERS);
  const [applicants, setApplicants] = useState<Applicant[]>(APPLICANTS);
  const [queue, setQueue] = useState<ModerationItem[]>(MODERATION_QUEUE);
  const [reports, setReports] = useState<Report[]>(REPORTS);

  const pendingApplicants = applicants.filter((a) => a.status === "pending").length;
  const pendingQueue = queue.filter((q) => q.status === "pending").length;
  const openReports = reports.filter((r) => r.status === "open").length;

  return (
    <div className="px-5 py-10 sm:px-10">
      <h1 className="display-md">Platform</h1>
      <p className="mt-2 text-sm text-graphite">
        {pendingApplicants} applications, {pendingQueue} photos to review, {openReports} open reports.
      </p>

      <Tabs
        className="mt-8"
        label="Admin sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "overview", label: "Activity" },
          { value: "photographers", label: "Photographers", count: pendingApplicants || undefined },
          { value: "moderation", label: "Moderation", count: pendingQueue || undefined },
          { value: "reports", label: "Reports", count: openReports || undefined },
        ]}
      />

      {tab === "overview" && (
        <TabPanel value="overview" className="pt-8">
          <dl className="grid gap-px overflow-hidden rounded-sm border border-rule bg-rule sm:grid-cols-2 xl:grid-cols-4">
            {ACTIVITY.map((a) => (
              <div key={a.label} className="bg-paper p-6">
                <dt className="text-sm text-graphite">{a.label}</dt>
                <dd className="mt-2 font-display text-4xl tabular-nums">{a.value.toLocaleString("en-US")}</dd>
                <dd className="meta mt-1">{a.change} on last week</dd>
              </div>
            ))}
          </dl>
          <p className="meta mt-2">Sample figures.</p>
          <section className="mt-10 max-w-2xl" aria-labelledby="top-q">
            <h2 id="top-q" className="font-display text-2xl">
              Most searched this week
            </h2>
            <ol className="mt-4 divide-y divide-rule border-y border-rule">
              {TOP_QUERIES.map((q, i) => (
                <li key={q} className="flex items-baseline gap-4 py-3 text-sm">
                  <span className="w-5 tabular-nums text-graphite">{i + 1}</span>
                  <Link href={buildResultsUrl({ q })} className="hover:underline hover:underline-offset-4">
                    {q}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </TabPanel>
      )}

      {tab === "photographers" && (
        <TabPanel value="photographers" className="space-y-12 pt-8">
          <section aria-labelledby="apps">
            <h2 id="apps" className="font-display text-2xl">
              Applications
            </h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {applicants.map((a) => (
                <li key={a.id} className="flex gap-4 border border-rule bg-white/50 p-4">
                  <Photo src={a.sample} alt={`Sample from ${a.name}`} sizes="96px" className="size-24 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{a.name}</p>
                    <p className="meta">
                      {a.categories}, {a.district}. Applied {a.submitted}
                    </p>
                    {a.status === "pending" ? (
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" onClick={() => setApplicants((l) => l.map((x) => (x.id === a.id ? { ...x, status: "approved" } : x)))}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setApplicants((l) => l.map((x) => (x.id === a.id ? { ...x, status: "rejected" } : x)))}>
                          Decline
                        </Button>
                      </div>
                    ) : (
                      <Tag className="mt-3">{a.status === "approved" ? "Approved" : "Declined"}</Tag>
                    )}
                  </div>
                </li>
              ))}
            </ul>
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
                  {people.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4">
                        <Link href={`/photographers/${p.slug}`} className="hover:underline">
                          {p.name}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-graphite">{p.categories.map(categoryLabel).join(", ")}</td>
                      <td className="py-3 pr-4">{p.district}</td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right tabular-nums">{formatAZN(p.priceFrom)}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{imagesFor(p.id).length}</td>
                      <td className="py-3 pr-4">
                        <Tag detected={p.status === "suspended"}>{p.status === "active" ? "Active" : "Suspended"}</Tag>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant={p.status === "active" ? "ghost" : "outline"}
                          onClick={() =>
                            setPeople((l) =>
                              l.map((x) => (x.id === p.id ? { ...x, status: x.status === "active" ? "suspended" : "active" } : x)),
                            )
                          }
                        >
                          {p.status === "active" ? "Suspend" : "Reactivate"}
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
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {queue.map((m) => (
              <li key={m.id} className={m.status !== "pending" ? "opacity-50" : ""}>
                <Photo src={m.src} alt={`Upload by ${m.photographer}`} sizes="(max-width:640px) 100vw, 25vw" className="aspect-[4/5]" />
                <p className="mt-3 text-sm font-medium">{m.photographer}</p>
                <p className="meta">Uploaded {m.uploaded}</p>
                <p className="mt-1 text-sm">{m.reason}</p>
                {m.status === "pending" ? (
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" onClick={() => setQueue((l) => l.map((x) => (x.id === m.id ? { ...x, status: "approved" } : x)))}>
                      Approve
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setQueue((l) => l.map((x) => (x.id === m.id ? { ...x, status: "removed" } : x)))}>
                      Remove
                    </Button>
                  </div>
                ) : (
                  <Tag className="mt-3">{m.status === "approved" ? "Approved" : "Removed"}</Tag>
                )}
              </li>
            ))}
          </ul>
        </TabPanel>
      )}

      {tab === "reports" && (
        <TabPanel value="reports" className="pt-8">
          <ul className="max-w-3xl space-y-4">
            {reports.map((r) => (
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
                    <Button size="sm" onClick={() => setReports((l) => l.map((x) => (x.id === r.id ? { ...x, status: "resolved" } : x)))}>
                      Mark resolved
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setReports((l) => l.map((x) => (x.id === r.id ? { ...x, status: "dismissed" } : x)))}>
                      Dismiss
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </TabPanel>
      )}
    </div>
  );
}
