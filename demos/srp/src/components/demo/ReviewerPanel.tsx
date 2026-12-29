import { Link } from "@tanstack/react-router";
import { Compass, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useDemo } from "@/lib/demo/store";

import { RoleSwitch } from "./RoleSwitch";

const item =
  "group grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2 border-b border-border py-3 hover:bg-accent";

/** Small floating guide so committee reviewers can jump between the seven sections. */
export function ReviewerPanel() {
  const [open, setOpen] = useState(false);
  const { reset } = useDemo();
  const close = () => setOpen(false);
  const row = (n: string, title: string, note: string) => (
    <>
      <span className="eyebrow pt-1 text-muted-foreground">{n}</span>
      <span className="min-w-0">
        <span className="block font-semibold group-hover:underline">{title}</span>
        <span className="block text-sm text-muted-foreground">{note}</span>
      </span>
    </>
  );
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          className="fixed right-3 bottom-3 z-40 h-11 rounded-full border-2 border-foreground bg-brand px-4 text-brand-foreground shadow-lg hover:bg-brand/90 sm:right-5 sm:bottom-5"
          aria-label="Open reviewer guide"
        >
          <Compass aria-hidden="true" />
          Reviewer guide
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Reviewer guide</SheetTitle>
          <SheetDescription>
            Seven connected sections. Everything is simulated and held in this browser only.
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Demo sections" className="px-4">
          <Link to="/" onClick={close} className={item}>
            {row("01", "Home", "Editorial landing page and pathways")}
          </Link>
          <Link to="/apply" onClick={close} className={item}>
            {row("02", "Application centre", "Membership and professional registration workflows")}
          </Link>
          <Link to="/mysrp" onClick={close} className={item}>
            {row("03", "MySRP", "Demo member area: CPD, declaration, certificates")}
          </Link>
          <Link to="/resources" onClick={close} className={item}>
            {row("04", "Resource library", "Search, filters and visibility by simulated role")}
          </Link>
          <Link to="/conference" onClick={close} className={item}>
            {row("05", "Conference microsite", "Programme, abstracts, booking with VAT")}
          </Link>
          <Link to="/admin" onClick={close} className={item}>
            {row("06", "Admin workspace", "Reviews, documents, bookings, audit log")}
          </Link>
          <Link to="/rpc" onClick={close} className={item}>
            {row("07", "Radiation Protection Council", "Subsite with fictional register search")}
          </Link>
        </nav>
        <div className="space-y-4 px-4 pb-8">
          <RoleSwitch id="reviewer-role" />
          <p className="text-sm text-muted-foreground">
            Switching role changes which sample records and actions are shown. It demonstrates
            behaviour only and is not a sign-in or a security control.
          </p>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              reset();
              toast.success("Demo data reset to the original sample records.");
            }}
          >
            <RotateCcw aria-hidden="true" />
            Reset demo data
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
