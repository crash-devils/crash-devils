import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DemoNote, FormError, Pick } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RESOURCE_CATEGORIES } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import type { Access, Resource } from "@/lib/demo/types";

const empty = {
  title: "Sample document: new record",
  filename: "sample-new-record_v1.pdf",
  category: RESOURCE_CATEGORIES[0] ?? "Guidance",
  keywords: "sample, demonstration",
  access: "members" as Access,
  date: "2026-12-29",
};

/** Mock document editor: metadata only, no file is uploaded. `target` null creates a record. */
export function ResourceEditor({
  open,
  onOpenChange,
  target,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  target: Resource | null;
}) {
  const { saveResource } = useDemo();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      target
        ? {
            title: target.title,
            filename: target.filename,
            category: target.category,
            keywords: target.keywords.join(", "),
            access: target.access,
            date: target.date,
          }
        : empty,
    );
  }, [open, target]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Enter a title.");
    if (!/^[\w.-]+\.[a-z0-9]{2,5}$/i.test(form.filename.trim()))
      return setError("Enter an original filename with an extension, for example sample-note_v1.pdf.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return setError("Enter a valid date.");
    const keywords = form.keywords.split(",").map((k) => k.trim()).filter(Boolean);
    if (keywords.length === 0) return setError("Add at least one keyword.");
    saveResource(
      {
        title: form.title.trim(),
        filename: form.filename.trim(),
        category: form.category,
        keywords,
        access: form.access,
        date: form.date,
        summary: target?.summary ?? "Sample record created in the mock document editor.",
      },
      target?.id ?? null,
    );
    toast.success(target ? `${target.id} metadata updated.` : "Sample document record created.");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {target ? `Edit ${target.id}` : "New sample document record"}
          </DialogTitle>
          <DialogDescription>Mock document editor: sample metadata only.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="res-title">Title</Label>
            <Input id="res-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="res-file">Original filename</Label>
            <Input id="res-file" value={form.filename} onChange={(e) => setForm({ ...form, filename: e.target.value })} className="font-mono text-sm" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Pick id="res-cat" label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })} options={RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            <Pick
              id="res-access"
              label="Access scope"
              value={form.access}
              onChange={(v) => setForm({ ...form, access: v as Access })}
              options={[
                { value: "public", label: "Public" },
                { value: "members", label: "Members" },
                { value: "committee", label: "Committee" },
              ]}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="res-keywords">Keywords (comma separated)</Label>
              <Input id="res-keywords" value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="res-date">Document date</Label>
              <Input id="res-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <FormError>{error}</FormError>
          <DemoNote>No file is uploaded. Only this sample metadata changes, in this browser.</DemoNote>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save metadata</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
