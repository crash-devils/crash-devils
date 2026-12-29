import { ChevronLeft, ChevronRight, Download, FileText, Pencil, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import instrumentsImg from "@/assets/instruments.jpg";
import { RoleSwitch } from "@/components/demo/RoleSwitch";
import { AccessBadge, DemoNote, EmptyState, Pick } from "@/components/site/primitives";
import { PageIntro } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { accessForRole, filterResources, fmtDate, paginate } from "@/lib/demo/logic";
import { RESOURCE_CATEGORIES } from "@/lib/demo/seed";
import { ROLE_LABEL, useDemo } from "@/lib/demo/store";
import type { Resource } from "@/lib/demo/types";

import { ResourceEditor } from "./ResourceEditor";

export interface ResourceSearch {
  q?: string;
  cat?: string;
  access?: string;
  year?: string;
  page?: number;
}

const PAGE_SIZE = 6;

export function ResourceLibrary({
  search,
  onSearch,
}: {
  search: ResourceSearch;
  onSearch: (next: ResourceSearch) => void;
}) {
  const { state } = useDemo();
  const [editorOpen, setEditorOpen] = useState(false);
  const [target, setTarget] = useState<Resource | null>(null);

  const query = { q: search.q ?? "", category: search.cat ?? "", access: search.access ?? "", year: search.year ?? "" };
  const results = filterResources(state.resources, state.role, query);
  const { pages, current, slice } = paginate(results, search.page ?? 1, PAGE_SIZE);
  const allowed = accessForRole(state.role);
  const hiddenByRole = state.resources.length - state.resources.filter((r) => allowed.includes(r.access)).length;
  const years = [...new Set(state.resources.map((r) => r.date.slice(0, 4)))].sort().reverse();
  const isAdmin = state.role === "admin";
  const hasFilters = Boolean(query.q || query.category || query.access || query.year);

  /** Merge a change into the URL state, dropping empty values and returning to page one. */
  const patch = (key: "q" | "cat" | "access" | "year", value: string) => {
    const next: ResourceSearch = { ...search };
    delete next.page;
    if (value) next[key] = value;
    else delete next[key];
    onSearch(next);
  };
  const goto = (page: number) => {
    const next: ResourceSearch = { ...search };
    if (page > 1) next.page = page;
    else delete next.page;
    onSearch(next);
  };

  return (
    <>
      <PageIntro
        eyebrow="Resource library"
        title="Find it by name, keyword or date."
        aside={
          <img src={instrumentsImg} alt="A survey meter, personal dosimeter and notebook on a table" width={1536} height={1024} fetchPriority="high" className="hidden aspect-[3/2] w-full object-cover lg:block" />
        }
      >
        <p>
          Sample records show the original filename, title, keywords and access scope. Switch the
          simulated role to see how the listing changes for each audience.
        </p>
      </PageIntro>

      <div className="shell py-10 lg:py-14">
        <div className="grid gap-6 border border-foreground bg-card p-5 lg:grid-cols-[minmax(0,1fr)_16rem] lg:p-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-1.5 sm:col-span-2 xl:col-span-4">
              <Label htmlFor="res-q">Search by title, filename or keyword</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input id="res-q" type="search" value={query.q} onChange={(e) => patch("q", e.target.value)} placeholder="e.g. monitoring, minutes, .pptx" className="h-11 bg-background pl-9" />
              </div>
            </div>
            <Pick id="res-f-cat" label="Category" value={query.category} onChange={(v) => patch("cat", v)} options={[{ value: "", label: "All categories" }, ...RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c }))]} className="xl:col-span-2" />
            <Pick
              id="res-f-access"
              label="Access scope"
              value={query.access}
              onChange={(v) => patch("access", v)}
              options={[
                { value: "", label: "Any scope" },
                { value: "public", label: "Public" },
                { value: "members", label: "Members" },
                { value: "committee", label: "Committee" },
              ]}
            />
            <Pick id="res-f-year" label="Year" value={query.year} onChange={(v) => patch("year", v)} options={[{ value: "", label: "Any year" }, ...years.map((y) => ({ value: y, label: y }))]} />
          </div>
          <div className="space-y-3 border-t border-border pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <RoleSwitch id="res-role" />
            <p className="text-sm text-muted-foreground">
              Demonstrates filtered results only. It is not a security claim.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-foreground pb-3">
          <p aria-live="polite" className="font-medium">
            {results.length} sample {results.length === 1 ? "record" : "records"} listed for {ROLE_LABEL[state.role]}
            {hiddenByRole > 0 ? <span className="font-normal text-muted-foreground"> · {hiddenByRole} not listed for this role</span> : null}
          </p>
          <div className="flex flex-wrap gap-2">
            {hasFilters ? (
              <Button variant="ghost" size="sm" className="h-9" onClick={() => onSearch({})}>
                <X aria-hidden="true" /> Clear filters
              </Button>
            ) : null}
            {isAdmin ? (
              <Button size="sm" className="h-9" onClick={() => { setTarget(null); setEditorOpen(true); }}>
                <Plus aria-hidden="true" /> New sample record
              </Button>
            ) : null}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No sample records match"
              action={hasFilters ? <Button variant="outline" className="border-foreground" onClick={() => onSearch({})}>Clear filters</Button> : undefined}
            >
              {query.access && !allowed.includes(query.access as Resource["access"])
                ? `The simulated ${ROLE_LABEL[state.role]} role does not list ${query.access} records. Switch role to see them.`
                : "Try a different keyword, category or year."}
            </EmptyState>
          </div>
        ) : (
          <ul>
            {slice.map((r) => (
              <li key={r.id} className="grid gap-4 border-b border-border py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center bg-secondary" aria-hidden="true">
                    <FileText className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl leading-snug">{r.title}</h2>
                    <p className="mt-1 truncate font-mono text-xs text-muted-foreground" title={r.filename}>
                      {r.filename}
                    </p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
                      <AccessBadge access={r.access} />
                      <span>{r.category}</span>
                      <span>{fmtDate(r.date)}</span>
                      <span className="flex flex-wrap gap-1">
                        {r.keywords.map((k) => (
                          <button key={k} type="button" onClick={() => patch("q", k)} className="rounded-sm bg-muted px-1.5 py-0.5 text-xs text-foreground hover:bg-accent" aria-label={`Search keyword ${k}`}>
                            #{k}
                          </button>
                        ))}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <Button variant="outline" size="sm" className="h-9 border-foreground" onClick={() => toast(`Simulated download of ${r.filename}. No file exists in this demonstration.`)}>
                    <Download aria-hidden="true" /> Simulate download
                  </Button>
                  {isAdmin ? (
                    <Button variant="ghost" size="sm" className="h-9" onClick={() => { setTarget(r); setEditorOpen(true); }} aria-label={`Edit metadata for ${r.title}`}>
                      <Pencil aria-hidden="true" /> Edit metadata
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}

        {pages > 1 ? (
          <nav aria-label="Pagination" className="mt-6 flex items-center justify-between gap-3">
            <Button variant="outline" className="border-foreground" disabled={current <= 1} onClick={() => goto(current - 1)}>
              <ChevronLeft aria-hidden="true" /> Previous
            </Button>
            <p className="text-sm" aria-live="polite">
              Page {current} of {pages}
            </p>
            <Button variant="outline" className="border-foreground" disabled={current >= pages} onClick={() => goto(current + 1)}>
              Next <ChevronRight aria-hidden="true" />
            </Button>
          </nav>
        ) : null}

        <DemoNote className="mt-8">
          {isAdmin
            ? "Simulated Administrator role: use Edit metadata or New sample record to open the mock document editor."
            : "Select the simulated Administrator role to open the mock document editor from this page."}
        </DemoNote>
      </div>
      <ResourceEditor open={editorOpen} onOpenChange={setEditorOpen} target={target} />
    </>
  );
}
