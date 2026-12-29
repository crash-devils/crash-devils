import { ArrowUpRight } from "lucide-react";

/** Persistent notice shown above every public and admin page. */
export function DemoBanner() {
  return (
    <div
      role="region"
      aria-label="Demonstration notice"
      className="on-dark sticky top-0 z-50 border-b border-ink-line bg-ink text-ink-foreground"
    >
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 text-xs">
        <p className="min-w-0">
          <span className="mr-2 inline-block size-2 translate-y-[-1px] bg-brand" aria-hidden="true" />
          <strong className="font-semibold">
            Independent design concept by Crashdevils · Demonstration only
          </strong>
          <span className="hidden text-ink-muted lg:inline">
            {" "}
            · Not affiliated with or endorsed by The Society for Radiological Protection
          </span>
        </p>
        <a
          href="https://srp-uk.org/"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex shrink-0 items-center gap-1 underline underline-offset-4 hover:text-brand"
        >
          Official SRP website
          <ArrowUpRight className="size-3" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}

export function ConceptDisclaimer({ className }: { className?: string }) {
  return (
    <p className={className}>
      This is an independent design concept prepared by Crashdevils for a tender response. It is not
      affiliated with, endorsed by or operated by The Society for Radiological Protection or the
      Radiation Protection Council. All records, names, prices and documents shown are synthetic.
      Nothing entered here is submitted, emailed, charged or stored outside this browser.
    </p>
  );
}
