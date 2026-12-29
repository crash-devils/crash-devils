import { Award } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** A clearly marked specimen; nothing is generated, downloaded or issued. */
export function SpecimenCertificate({
  title,
  recipient,
  detail,
  reference,
}: {
  title: string;
  recipient: string;
  detail: string;
  reference: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 border-foreground" aria-label={`View specimen: ${title}`}>
          <Award aria-hidden="true" />
          View specimen<span className="sr-only">: {title}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Specimen certificate</DialogTitle>
          <DialogDescription>Simulated preview. No certificate is issued or downloaded.</DialogDescription>
        </DialogHeader>
        <div className="relative overflow-hidden border-4 double border-foreground bg-background p-6 text-center sm:p-10">
          <span
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-6xl font-semibold tracking-widest text-foreground/10 -rotate-12 select-none"
            aria-hidden="true"
          >
            SPECIMEN
          </span>
          <p className="eyebrow text-teal">SRP concept · demonstration only</p>
          <p className="mt-4 font-display text-3xl leading-tight">{title}</p>
          <p className="mt-6 text-sm text-muted-foreground">This specimen is presented to</p>
          <p className="mt-1 font-display text-2xl">{recipient}</p>
          <p className="mx-auto mt-4 max-w-sm text-sm">{detail}</p>
          <p className="mt-8 font-mono text-xs text-muted-foreground">{reference}</p>
          <span className="mx-auto mt-6 block h-1 w-16 bg-brand" aria-hidden="true" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
