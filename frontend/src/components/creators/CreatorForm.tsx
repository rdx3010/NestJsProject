"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateCreator, useUpdateCreator } from "@/hooks/use-creators";
import type { Creator } from "@/types";
import { toast } from "sonner";

const NICHES = [
  "Lifestyle & Fashion", "Tech & Gaming", "Health & Wellness",
  "Finance & Business", "Food & Travel", "Fitness & Sports",
  "Beauty & Skincare", "Education & Science", "Entertainment",
];

const PLATFORMS = ["Instagram", "YouTube", "TikTok", "Twitter", "LinkedIn", "Twitch", "Podcast", "Blog"];

interface CreatorFormProps {
  open: boolean;
  onClose: () => void;
  creator?: Creator | null;
}

type FormState = {
  name: string; email: string; phone: string;
  niche: string; followers: string; platforms: string[];
  isActive: boolean;
};

const EMPTY: FormState = {
  name: "", email: "", phone: "", niche: "", followers: "", platforms: [], isActive: true,
};

export function CreatorForm({ open, onClose, creator }: CreatorFormProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const { mutate: createCreator, isPending: creating } = useCreateCreator();
  const { mutate: updateCreator, isPending: updating } = useUpdateCreator();
  const isPending = creating || updating;

  useEffect(() => {
    if (creator) {
      setForm({
        name: creator.name,
        email: creator.email,
        phone: creator.phone,
        niche: creator.niche,
        followers: String(creator.followers),
        platforms: creator.platforms,
        isActive: creator.isActive,
      });
    } else {
      setForm(EMPTY);
    }
  }, [creator, open]);

  function togglePlatform(p: string) {
    setForm((f) => ({
      ...f,
      platforms: f.platforms.includes(p)
        ? f.platforms.filter((x) => x !== p)
        : [...f.platforms, p],
    }));
  }

  function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.niche) return;
    const data = { ...form, followers: Number(form.followers) || 0 };
    if (creator) {
      updateCreator({ ...creator, ...data }, {
        onSuccess: () => { toast.success("Creator updated"); onClose(); },
        onError: () => toast.error("Failed to update creator"),
      });
    } else {
      createCreator(data, {
        onSuccess: () => { toast.success("Creator created"); onClose(); },
        onError: () => toast.error("Failed to create creator"),
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{creator ? "Edit Creator" : "Add Creator"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Followers</Label>
              <Input type="number" value={form.followers} onChange={(e) => setForm((f) => ({ ...f, followers: e.target.value }))} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Niche *</Label>
            <Select value={form.niche} onValueChange={(v) => setForm((f) => ({ ...f, niche: v ?? "" }))}>
              <SelectTrigger><SelectValue placeholder="Select niche" /></SelectTrigger>
              <SelectContent>
                {NICHES.map((n) => <SelectItem key={n} value={n}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Platforms</Label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                    form.platforms.includes(p)
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : creator ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
