import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, ImagePlus, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { AiWriter } from "@/components/site/AiWriter";
import { MemberAvatar } from "@/components/site/MemberAvatar";
import { StandingNotice } from "@/components/site/StandingNotice";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { lovable } from "@/integrations/lovable-client";
import {
  EMPTY_SOCIALS,
  MAX_PROJECTS,
  MAX_SKILLS,
  MAX_SPECIALTIES,
  portfolioInputSchema,
  projectInputSchema,
  type PortfolioDetail,
  type PortfolioInput,
  type Project,
  type Socials,
} from "@/lib/portfolio-schema";
import {
  deleteMyPortfolioFn,
  deleteProjectFn,
  getMyPortfolioFn,
  saveMyPortfolioFn,
  saveProjectFn,
} from "@/lib/portfolios.functions";
import { SITE, SPECIALTIES, type Specialty } from "@/lib/site";
import { uploadImage } from "@/lib/upload-image";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: `My portfolio — ${SITE.name}` },
      { name: "description", content: `Edit your ${SITE.name} developer portfolio.` },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

const MY_KEY = ["my-portfolio"] as const;
const field = "rounded-xl border-border bg-background/60 text-base font-semibold";

function useRefreshPortfolioData() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [MY_KEY, ["portfolios"], ["leaderboard"], ["community"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

function DashboardPage() {
  const { data: session } = lovable.auth.useSession();
  const getMine = useServerFn(getMyPortfolioFn);
  const userId = session?.user.id;
  const query = useQuery({ queryKey: MY_KEY, queryFn: () => getMine(), enabled: !!userId });
  const portfolio = query.data ?? null;

  return (
    <div className="shell pt-32 pb-28 sm:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-5xl sm:text-6xl">My portfolio</h1>
          <p className="mt-3 max-w-xl font-semibold text-muted-foreground">
            This is what clients and collaborators see. Fill in what you can, then publish.
          </p>
        </div>
        {portfolio ? (
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "rounded-xl px-3.5 py-2 text-sm font-extrabold",
                portfolio.published ? "bg-success/15 text-success" : "bg-secondary text-muted-foreground",
              )}
            >
              {portfolio.published ? "Published" : "Not published"}
            </span>
            {portfolio.published ? (
              <Button asChild variant="outline">
                <Link to="/portfolios/$handle" params={{ handle: portfolio.handle }}>
                  View public page <ArrowUpRight />
                </Link>
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {userId ? <StandingNotice /> : null}

      {!userId || query.isPending ? (
        <div className="mt-16 flex items-center gap-3 font-bold text-muted-foreground" role="status">
          <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Loading your portfolio…
        </div>
      ) : query.isError ? (
        <div role="alert" className="mt-12 rounded-3xl border border-destructive/50 bg-destructive/10 p-7">
          <p className="display text-2xl">Your portfolio didn't load.</p>
          <p className="mt-2 font-semibold text-muted-foreground">Check your connection and try again.</p>
          <Button className="mt-5" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="mt-12 grid gap-10">
          <PortfolioForm
            key={portfolio?.handle ?? "new"}
            portfolio={portfolio}
            userId={userId}
            defaultName={session?.user.name ?? ""}
          />
          {portfolio ? <ProjectsSection projects={portfolio.projects} userId={userId} /> : null}
          {portfolio ? <DeletePortfolio /> : null}
        </div>
      )}
    </div>
  );
}

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card/70 p-6 sm:p-8">
      <h2 className="display text-2xl sm:text-3xl">{title}</h2>
      {hint ? <p className="mt-1.5 font-semibold text-muted-foreground">{hint}</p> : null}
      <div className="mt-6 grid gap-5">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-sm font-extrabold">
        {label}
      </Label>
      {children}
      {error ? (
        <p className="text-sm font-bold text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-sm font-semibold text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function ImagePicker({
  userId,
  onUploaded,
  label,
}: {
  userId: string;
  onUploaded: (url: string) => void;
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        tabIndex={-1}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          try {
            onUploaded(await uploadImage(file, userId));
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "The image couldn't be uploaded.");
          } finally {
            setBusy(false);
          }
        }}
      />
      <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />}
        {busy ? "Uploading…" : label}
      </Button>
    </>
  );
}

const SOCIAL_FIELDS: { key: keyof Socials; label: string; placeholder: string }[] = [
  { key: "discord", label: "Discord username", placeholder: "yourname" },
  { key: "roblox", label: "Roblox profile", placeholder: "https://www.roblox.com/users/…" },
  { key: "twitter", label: "X / Twitter", placeholder: "https://x.com/…" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@…" },
  { key: "github", label: "GitHub", placeholder: "https://github.com/…" },
  { key: "website", label: "Website", placeholder: "https://…" },
];

function PortfolioForm({
  portfolio,
  userId,
  defaultName,
}: {
  portfolio: PortfolioDetail | null;
  userId: string;
  defaultName: string;
}) {
  const save = useServerFn(saveMyPortfolioFn);
  const refresh = useRefreshPortfolioData();
  const [form, setForm] = useState<PortfolioInput>(() => ({
    handle: portfolio?.handle ?? "",
    display_name: portfolio?.display_name ?? defaultName.slice(0, 60),
    headline: portfolio?.headline ?? "",
    specialties: (portfolio?.specialties ?? []).filter((s): s is Specialty =>
      (SPECIALTIES as readonly string[]).includes(s),
    ),
    bio: portfolio?.bio ?? "",
    experience: portfolio?.experience ?? "",
    location: portfolio?.location ?? "",
    avatar_url: portfolio?.avatar_url ?? null,
    skills: portfolio?.skills ?? [],
    socials: portfolio?.socials ?? EMPTY_SOCIALS,
    open_to_work: portfolio?.open_to_work ?? true,
    published: portfolio?.published ?? false,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [skillDraft, setSkillDraft] = useState("");

  const set = <K extends keyof PortfolioInput>(key: K, value: PortfolioInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const mutation = useMutation({
    mutationFn: (data: PortfolioInput) => save({ data }),
    onSuccess: async (result, data) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      await refresh();
      toast.success(data.published ? "Saved. Your portfolio is live." : "Saved as a draft.");
    },
    onError: () => toast.error("We couldn't save your portfolio. Please try again."),
  });

  const addSkill = () => {
    const skill = skillDraft.trim().slice(0, 30);
    setSkillDraft("");
    if (!skill || form.skills.length >= MAX_SKILLS) return;
    if (form.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) return;
    set("skills", [...form.skills, skill]);
  };

  const onSkillKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
  };

  const toggleSpecialty = (s: Specialty) => {
    if (form.specialties.includes(s)) {
      set(
        "specialties",
        form.specialties.filter((x) => x !== s),
      );
    } else if (form.specialties.length < MAX_SPECIALTIES) {
      set("specialties", [...form.specialties, s]);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = portfolioInputSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!(key in next)) next[key] = issue.message;
      }
      setErrors(next);
      toast.error("Some details need a second look.");
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <Card title="The basics">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5">
          <MemberAvatar
            name={form.display_name || "?"}
            src={form.avatar_url}
            eager
            className="size-20 rounded-3xl text-3xl"
          />
          <div className="flex flex-wrap gap-2">
            <ImagePicker
              userId={userId}
              label={form.avatar_url ? "Change picture" : "Upload picture"}
              onUploaded={(url) => set("avatar_url", url)}
            />
            {form.avatar_url ? (
              <Button type="button" variant="ghost" onClick={() => set("avatar_url", null)}>
                Remove
              </Button>
            ) : null}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="display_name" label="Display name" error={errors["display_name"]}>
            <Input
              id="display_name"
              value={form.display_name}
              maxLength={60}
              onChange={(e) => set("display_name", e.target.value)}
              className={cn(field, "h-12")}
            />
          </Field>
          <Field
            id="handle"
            label="Handle"
            hint="Your page address. Lowercase letters, numbers and underscores."
            error={errors["handle"]}
          >
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-extrabold text-muted-foreground">
                @
              </span>
              <Input
                id="handle"
                value={form.handle}
                maxLength={24}
                autoCapitalize="none"
                spellCheck={false}
                onChange={(e) => set("handle", e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                className={cn(field, "h-12 pl-9")}
              />
            </div>
          </Field>
        </div>
        <Field
          id="headline"
          label="Headline"
          hint="One line on what you do, such as “Scripter focused on combat systems”."
          error={errors["headline"]}
        >
          <Input
            id="headline"
            value={form.headline}
            maxLength={120}
            onChange={(e) => set("headline", e.target.value)}
            className={cn(field, "h-12")}
          />
        </Field>
        <Field id="location" label="Location or timezone" error={errors["location"]}>
          <Input
            id="location"
            value={form.location}
            maxLength={80}
            onChange={(e) => set("location", e.target.value)}
            className={cn(field, "h-12 sm:max-w-sm")}
          />
        </Field>
      </Card>

      <Card title="Specialties" hint={`Pick up to ${MAX_SPECIALTIES}. These decide where you show up when people browse.`}>
        <div role="group" aria-label="Specialties" className="flex flex-wrap gap-2">
          {SPECIALTIES.map((s) => {
            const on = form.specialties.includes(s);
            const full = !on && form.specialties.length >= MAX_SPECIALTIES;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                disabled={full}
                onClick={() => toggleSpecialty(s)}
                className={cn(
                  "rounded-xl border px-3.5 py-2 text-sm font-extrabold transition duration-200 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/60 disabled:opacity-40",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background/60 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
      </Card>

      <Card title="About you">
        <Field id="bio" label="About me" error={errors["bio"]}>
          <Textarea
            id="bio"
            value={form.bio}
            maxLength={4000}
            rows={6}
            onChange={(e) => set("bio", e.target.value)}
            className={field}
          />
          <AiWriter
            kind="bio"
            context={{ display_name: form.display_name, specialties: form.specialties, skills: form.skills }}
            onUse={(text) => set("bio", text)}
          />
        </Field>
        <Field
          id="experience"
          label="Development experience"
          hint="Studios, games and teams you've worked with, and for how long."
          error={errors["experience"]}
        >
          <Textarea
            id="experience"
            value={form.experience}
            maxLength={4000}
            rows={6}
            onChange={(e) => set("experience", e.target.value)}
            className={field}
          />
          <AiWriter
            kind="experience"
            context={{ display_name: form.display_name, specialties: form.specialties, skills: form.skills }}
            onUse={(text) => set("experience", text)}
          />
        </Field>
        <Field
          id="skills"
          label="Skills"
          hint={`Press Enter after each one. ${form.skills.length} of ${MAX_SKILLS} used.`}
        >
          {form.skills.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {form.skills.map((s) => (
                <li
                  key={s}
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary/50 py-1 pr-1 pl-2.5 text-sm font-bold"
                >
                  {s}
                  <button
                    type="button"
                    aria-label={`Remove ${s}`}
                    onClick={() =>
                      set(
                        "skills",
                        form.skills.filter((x) => x !== s),
                      )
                    }
                    className="grid size-6 place-items-center rounded-md text-muted-foreground transition hover:bg-background hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex max-w-md gap-2">
            <Input
              id="skills"
              value={skillDraft}
              maxLength={30}
              placeholder="Luau, Blender, Moon Animator…"
              disabled={form.skills.length >= MAX_SKILLS}
              onChange={(e) => setSkillDraft(e.target.value)}
              onKeyDown={onSkillKey}
              className={cn(field, "h-12")}
            />
            <Button type="button" variant="outline" onClick={addSkill} disabled={!skillDraft.trim()}>
              Add
            </Button>
          </div>
        </Field>
      </Card>

      <Card title="Where to find you" hint="Add the ones you want people to use. Links need to start with https://.">
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIAL_FIELDS.map((s) => (
            <Field key={s.key} id={`social-${s.key}`} label={s.label} error={errors[`socials.${s.key}`]}>
              <Input
                id={`social-${s.key}`}
                value={form.socials[s.key]}
                placeholder={s.placeholder}
                maxLength={s.key === "discord" ? 40 : 300}
                inputMode={s.key === "discord" ? "text" : "url"}
                onChange={(e) => set("socials", { ...form.socials, [s.key]: e.target.value })}
                className={cn(field, "h-12")}
              />
            </Field>
          ))}
        </div>
      </Card>

      <Card title="Visibility">
        <label className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5">
          <span>
            <span className="block font-extrabold">Open to work</span>
            <span className="block text-sm font-semibold text-muted-foreground">
              Shows a green “Open to work” mark on your card and page.
            </span>
          </span>
          <Switch checked={form.open_to_work} onCheckedChange={(v) => set("open_to_work", v)} />
        </label>
        <label className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 border-t border-border pt-5">
          <span>
            <span className="block font-extrabold">Publish my portfolio</span>
            <span className="block text-sm font-semibold text-muted-foreground">
              When on, anyone can see your portfolio and you appear on the leaderboard.
            </span>
          </span>
          <Switch checked={form.published} onCheckedChange={(v) => set("published", v)} />
        </label>
      </Card>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button type="submit" size="lg" disabled={mutation.isPending} className="shadow-2xl">
          {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
          {mutation.isPending ? "Saving…" : portfolio ? "Save changes" : "Save portfolio"}
        </Button>
      </div>
    </form>
  );
}

function DeletePortfolio() {
  const remove = useServerFn(deleteMyPortfolioFn);
  const refresh = useRefreshPortfolioData();
  const [confirming, setConfirming] = useState(false);

  const mutation = useMutation({
    mutationFn: () => remove(),
    onSuccess: async (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      await refresh();
      setConfirming(false);
      toast.success("Your portfolio was deleted.");
    },
    onError: () => toast.error("We couldn't delete your portfolio. Please try again."),
  });

  return (
    <section className="grid gap-4 rounded-3xl border border-destructive/40 bg-card/40 p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-8">
      <div>
        <h2 className="display text-2xl">Delete portfolio</h2>
        <p className="mt-1.5 font-semibold text-muted-foreground">
          Removes your portfolio, its projects and every picture you uploaded. Your account stays.
        </p>
      </div>
      <Button type="button" variant="destructive" onClick={() => setConfirming(true)}>
        <Trash2 /> Delete portfolio
      </Button>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="display text-2xl">Delete your portfolio?</AlertDialogTitle>
            <AlertDialogDescription className="font-semibold">
              Your page, projects and pictures will be removed and you'll leave the leaderboard.
              This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              disabled={mutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                mutation.mutate();
              }}
            >
              {mutation.isPending ? "Deleting…" : "Delete portfolio"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

type ProjectDraft = {
  id?: string;
  title: string;
  description: string;
  role: string;
  link_url: string;
  video_url: string;
  image_url: string | null;
};

const EMPTY_PROJECT: ProjectDraft = {
  title: "",
  description: "",
  role: "",
  link_url: "",
  video_url: "",
  image_url: null,
};

function ProjectsSection({ projects, userId }: { projects: Project[]; userId: string }) {
  const saveProject = useServerFn(saveProjectFn);
  const removeProject = useServerFn(deleteProjectFn);
  const refresh = useRefreshPortfolioData();
  const [draft, setDraft] = useState<ProjectDraft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<Project | null>(null);

  const saveMutation = useMutation({
    mutationFn: (data: ProjectDraft) => saveProject({ data }),
    onSuccess: async (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      await refresh();
      setDraft(null);
      toast.success("Project saved.");
    },
    onError: () => toast.error("We couldn't save the project. Please try again."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => removeProject({ data: { id } }),
    onSuccess: async (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      await refresh();
      setDeleting(null);
      toast.success("Project removed.");
    },
    onError: () => toast.error("We couldn't remove the project. Please try again."),
  });

  const open = (d: ProjectDraft) => {
    setErrors({});
    setDraft(d);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const parsed = projectInputSchema.safeParse(draft);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!(key in next)) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    saveMutation.mutate(draft);
  };

  const patch = (p: Partial<ProjectDraft>) => setDraft((d) => (d ? { ...d, ...p } : d));

  return (
    <section className="rounded-3xl border border-border bg-card/70 p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="display text-2xl sm:text-3xl">Games and projects</h2>
          <p className="mt-1.5 font-semibold text-muted-foreground">
            Roblox games, commissions and past work. {projects.length} of {MAX_PROJECTS} used.
          </p>
        </div>
        <Button type="button" onClick={() => open(EMPTY_PROJECT)} disabled={projects.length >= MAX_PROJECTS}>
          <Plus /> Add project
        </Button>
      </div>

      {projects.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-border px-5 py-10 text-center font-semibold text-muted-foreground">
          No projects yet. Add the work you're proudest of first.
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {projects.map((p) => (
            <li
              key={p.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-background/50 p-3"
            >
              {p.image_url ? (
                <img
                  src={p.image_url}
                  alt=""
                  loading="lazy"
                  className="h-14 w-24 rounded-xl object-cover"
                />
              ) : (
                <span className="grid h-14 w-24 place-items-center rounded-xl bg-secondary/60 text-muted-foreground">
                  <ImagePlus className="size-5" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-extrabold">{p.title}</p>
                <p className="truncate text-sm font-semibold text-muted-foreground">
                  {p.role || "No role added"}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${p.title}`}
                  onClick={() =>
                    open({
                      id: p.id,
                      title: p.title,
                      description: p.description,
                      role: p.role,
                      link_url: p.link_url ?? "",
                      video_url: p.video_url ?? "",
                      image_url: p.image_url,
                    })
                  }
                >
                  <Pencil />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${p.title}`}
                  onClick={() => setDeleting(p)}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={draft !== null} onOpenChange={(o) => (o ? null : setDraft(null))}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="display text-3xl">{draft?.id ? "Edit project" : "Add a project"}</DialogTitle>
            <DialogDescription className="font-semibold">
              Show what it is and what you did on it.
            </DialogDescription>
          </DialogHeader>
          {draft ? (
            <form onSubmit={onSubmit} noValidate className="grid gap-5">
              <Field id="p-title" label="Title" error={errors["title"]}>
                <Input
                  id="p-title"
                  value={draft.title}
                  maxLength={100}
                  onChange={(e) => patch({ title: e.target.value })}
                  className={cn(field, "h-12")}
                />
              </Field>
              <Field id="p-role" label="Your role" hint="For example “Lead scripter” or “Map builder”.">
                <Input
                  id="p-role"
                  value={draft.role}
                  maxLength={80}
                  onChange={(e) => patch({ role: e.target.value })}
                  className={cn(field, "h-12")}
                />
              </Field>
              <Field id="p-description" label="Description" error={errors["description"]}>
                <Textarea
                  id="p-description"
                  value={draft.description}
                  maxLength={2000}
                  rows={4}
                  onChange={(e) => patch({ description: e.target.value })}
                  className={field}
                />
              </Field>
              <Field
                id="p-link"
                label="Link"
                hint="The Roblox game page or anywhere the work lives."
                error={errors["link_url"]}
              >
                <Input
                  id="p-link"
                  value={draft.link_url}
                  maxLength={300}
                  inputMode="url"
                  placeholder="https://www.roblox.com/games/…"
                  onChange={(e) => patch({ link_url: e.target.value })}
                  className={cn(field, "h-12")}
                />
              </Field>
              <Field
                id="p-video"
                label="Video link"
                hint="YouTube links play right on your page."
                error={errors["video_url"]}
              >
                <Input
                  id="p-video"
                  value={draft.video_url}
                  maxLength={300}
                  inputMode="url"
                  placeholder="https://youtu.be/…"
                  onChange={(e) => patch({ video_url: e.target.value })}
                  className={cn(field, "h-12")}
                />
              </Field>
              <div className="grid gap-3">
                <span className="text-sm font-extrabold">Image</span>
                {draft.image_url ? (
                  <img
                    src={draft.image_url}
                    alt="Project preview"
                    className="aspect-video w-full rounded-2xl border border-border object-cover"
                  />
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <ImagePicker
                    userId={userId}
                    label={draft.image_url ? "Change image" : "Upload image"}
                    onUploaded={(url) => patch({ image_url: url })}
                  />
                  {draft.image_url ? (
                    <Button type="button" variant="ghost" onClick={() => patch({ image_url: null })}>
                      Remove
                    </Button>
                  ) : null}
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? <Loader2 className="animate-spin" /> : null}
                  {saveMutation.isPending ? "Saving…" : "Save project"}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(o) => (o ? null : setDeleting(null))}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="display text-2xl">Remove “{deleting?.title}”?</AlertDialogTitle>
            <AlertDialogDescription className="font-semibold">
              It will disappear from your portfolio. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (deleting) deleteMutation.mutate(deleting.id);
              }}
            >
              {deleteMutation.isPending ? "Removing…" : "Remove project"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
