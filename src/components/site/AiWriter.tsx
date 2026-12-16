import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { writePortfolioTextFn } from "@/lib/ai-writer.functions";
import { aiWriteInputSchema, type AiWriteInput } from "@/lib/portfolio-schema";

const COPY = {
  bio: {
    title: "Write my About me",
    prompt: "Tell us about yourself in your own words",
    placeholder: "e.g. scripter for 3 years, mostly combat systems and data stores, like working in small teams, based in Canada",
  },
  experience: {
    title: "Write my experience",
    prompt: "List what you've worked on and what you did",
    placeholder: "e.g. lead builder on a tycoon game for 8 months, made the lobby and 12 maps; commissions for two simulator games",
  },
} as const;

/** Turns a member's rough notes into polished text they can review before using. */
export function AiWriter({
  kind,
  context,
  onUse,
}: {
  kind: AiWriteInput["kind"];
  context: Pick<AiWriteInput, "display_name" | "specialties" | "skills">;
  onUse: (text: string) => void;
}) {
  const write = useServerFn(writePortfolioTextFn);
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const copy = COPY[kind];

  const mutation = useMutation({
    mutationFn: (input: AiWriteInput) => write({ data: input }),
    onSuccess: (result) => {
      if (result.ok) setDraft(result.text);
      else setError(result.error);
    },
    onError: () => setError("The writer couldn't finish. Please try again."),
  });

  function generate() {
    setError("");
    const parsed = aiWriteInputSchema.safeParse({ kind, notes, ...context });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Add a few details first.");
      return;
    }
    mutation.mutate(parsed.data);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="justify-self-start">
          <Sparkles /> Write with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl">{copy.title}</DialogTitle>
          <DialogDescription>
            Jot down the facts and the writer turns them into polished text. It only uses what you
            give it, and nothing changes until you choose to use the result.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor={`ai-notes-${kind}`} className="text-sm font-extrabold">
            {copy.prompt}
          </Label>
          <Textarea
            id={`ai-notes-${kind}`}
            value={notes}
            rows={5}
            maxLength={1500}
            placeholder={copy.placeholder}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded-xl border-border bg-background/60 text-base font-semibold"
          />
          {error ? (
            <p role="alert" className="text-sm font-bold text-destructive">
              {error}
            </p>
          ) : null}
        </div>
        {draft ? (
          <div className="grid gap-2">
            <Label htmlFor={`ai-draft-${kind}`} className="text-sm font-extrabold">
              Suggested text
            </Label>
            <Textarea
              id={`ai-draft-${kind}`}
              value={draft}
              rows={8}
              maxLength={4000}
              onChange={(e) => setDraft(e.target.value)}
              className="rounded-xl border-border bg-background/60 text-base font-semibold"
            />
            <p className="text-sm font-semibold text-muted-foreground">
              Check it says only true things about you. You can edit it here first.
            </p>
          </div>
        ) : null}
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={mutation.isPending} onClick={generate}>
            {mutation.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {mutation.isPending ? "Writing…" : draft ? "Write it again" : "Write it"}
          </Button>
          {draft ? (
            <Button
              type="button"
              onClick={() => {
                onUse(draft.trim());
                setOpen(false);
              }}
            >
              Use this text
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
