import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  Ambulance,
  ArrowRight,
  Baby,
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Droplets,
  Ear,
  Heart,
  HeartPulse,
  Home,
  MapPin,
  Mic,
  MoreHorizontal,
  Navigation,
  Phone,
  Pill,
  Save,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
  Thermometer,
  User,
  Users,
  Wallet,
  WifiOff,
  Wind,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

export const Route = createFileRoute("/assessment")({
  head: () => ({ meta: [
    { title: "Lafiya Guide | CareBridge" },
    { name: "description", content: "A step-by-step health guidance assessment to help you decide on a safe next step." },
    { property: "og:title", content: "Lafiya Guide | CareBridge" },
    { property: "og:description", content: "A step-by-step health guidance assessment to help you decide on a safe next step." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AssessmentPage,
});

type Who = "me" | "child" | "family";
type Age = "infant" | "child" | "teen" | "adult" | "older";
type Severity = "very-mild" | "mild" | "moderate" | "severe" | "emergency";
type Duration = "today" | "1-2" | "3-7" | "week+";

type Answers = {
  who?: Who;
  age?: Age;
  concern?: string;
  duration?: Duration;
  severity?: Severity;
  dangers: string[];
};

// intro + 7 question steps + summary + result = 10 screens; progress uses questions 1..8
const TOTAL_QUESTIONS = 7;
const ASSESSMENT_STAGES = [
  "Who needs help?",
  "Age group",
  "Main concern",
  "Duration",
  "Severity",
  "Danger signs",
  "Review answers",
] as const;

function AssessmentPage() {
  const [step, setStep] = useState(0); // 0 intro, 1..7 questions, 8 summary, 9 result
  const [answers, setAnswers] = useState<Answers>({ dangers: [] });
  const [offline, setOffline] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  function back() {
    if (step === 0) navigate({ to: "/home" });
    else setStep((s) => s - 1);
  }
  function next() {
    setStep((s) => s + 1);
  }
  function jumpTo(q: number) {
    setStep(q);
  }

  const showProgress = step >= 1 && step <= TOTAL_QUESTIONS;

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-[480px] min-h-dvh flex flex-col safe-bottom">
        <header className="px-5 pt-6 pb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={back}
              className="tap-target grid place-items-center h-11 w-11 -ml-2 rounded-2xl hover:bg-muted"
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex-1">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">Lafiya Guide</p>
              {showProgress && (
                <>
                  <p className="text-xs font-bold text-foreground mt-0.5">Step {step} of {TOTAL_QUESTIONS}</p>
                  <p className="text-xs text-muted-foreground">{ASSESSMENT_STAGES[step - 1]}</p>
                </>
              )}
            </div>
            {offline && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                <WifiOff className="h-3 w-3" /> Offline
              </span>
            )}
          </div>
          {showProgress && (
            <div
              className="mt-3 h-2 rounded-full bg-muted overflow-hidden"
              role="progressbar"
              aria-label="Assessment progress"
              aria-valuemin={1}
              aria-valuemax={TOTAL_QUESTIONS}
              aria-valuenow={step}
            >
              <div
                className="h-full bg-brand-gradient rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(step / TOTAL_QUESTIONS) * 100}%` }}
              />
            </div>
          )}
        </header>

        <main key={step} className="flex-1 px-5 pb-6 flex flex-col animate-soft-in">
          {step === 0 && <IntroStep onStart={next} />}
          {step === 1 && (
            <WhoStep
              value={answers.who}
              onSelect={(v) => {
                setAnswers({ ...answers, who: v });
                next();
              }}
            />
          )}
          {step === 2 && (
            <AgeStep
              value={answers.age}
              onSelect={(v) => {
                setAnswers({ ...answers, age: v });
                next();
              }}
            />
          )}
          {step === 3 && (
            <ConcernStep
              value={answers.concern}
              onSelect={(v) => {
                setAnswers({ ...answers, concern: v });
                next();
              }}
            />
          )}
          {step === 4 && (
            <DurationStep
              value={answers.duration}
              onSelect={(v) => {
                setAnswers({ ...answers, duration: v });
                next();
              }}
            />
          )}
          {step === 5 && (
            <SeverityStep
              value={answers.severity}
              onSelect={(v) => {
                setAnswers({ ...answers, severity: v });
                next();
              }}
            />
          )}
          {step === 6 && (
            <DangerStep
              value={answers.dangers}
              onChange={(v) => setAnswers({ ...answers, dangers: v })}
              onNext={next}
            />
          )}
          {step === 7 && <ReviewStep answers={answers} onConfirm={next} onEdit={jumpTo} />}
          {step === 8 && <AnalyzingStep onDone={next} />}
          {step === 9 && <ResultStep answers={answers} />}
        </main>
      </div>
    </div>
  );
}

/* -------------------- shared UI -------------------- */

function StepHeader({
  eyebrow,
  title,
  sub,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-widest text-primary">{eyebrow}</p>
      )}
      <h1 className="text-[26px] leading-tight font-extrabold tracking-tight mt-1 text-foreground">
        {title}
      </h1>
      {sub && <p className="text-[15px] text-muted-foreground mt-2 leading-relaxed">{sub}</p>}
    </div>
  );
}

function OptionCard({
  icon,
  label,
  sub,
  active,
  onClick,
  trailing,
}: {
  icon?: ReactNode;
  label: string;
  sub?: string;
  active?: boolean;
  onClick: () => void;
  trailing?: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      type="button"
      aria-pressed={active}
      className={`w-full tap-target rounded-2xl border-2 px-4 py-4 text-left flex items-center gap-4 transition-all ${
        active
          ? "border-brand-lime bg-accent-soft"
          : "border-border bg-card hover:border-primary/50"
      }`}
    >
      {icon && (
        <div
          className={`h-12 w-12 rounded-2xl grid place-items-center shrink-0 ${
            active ? "bg-brand-lime text-brand-text" : "bg-muted text-foreground"
          }`}
        >
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-bold text-foreground text-[15px]">{label}</p>
        {sub && <p className="text-sm text-muted-foreground mt-0.5 leading-snug">{sub}</p>}
      </div>
      {trailing ??
        (active ? (
          <Check className="h-5 w-5 text-primary" strokeWidth={3} />
        ) : (
          <ChevronRight className="h-5 w-5 text-muted-foreground/60" />
        ))}
    </button>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="tap-target w-full flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-base font-bold text-primary-foreground disabled:opacity-40 transition-colors active:scale-[0.98]"
    >
      {children}
    </button>
  );
}

function MedicalDisclaimer() {
  return (
    <div className="rounded-2xl bg-muted/60 border border-border px-4 py-3 text-[12px] leading-relaxed text-muted-foreground flex items-start gap-2">
      <Shield className="h-4 w-4 shrink-0 mt-0.5" />
      <span>
        This guidance is educational and should not replace advice from a qualified healthcare
        professional.
      </span>
    </div>
  );
}

/* -------------------- Intro -------------------- */

function IntroStep({ onStart }: { onStart: () => void }) {
  return (
    <>
      <div className="mb-7 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
          <HeartPulse className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase text-primary">A calmer first step</p>
          <p className="mt-0.5 text-sm text-muted-foreground">Personal health guidance, one step at a time</p>
        </div>
      </div>
      <h1 className="text-[30px] leading-tight font-extrabold text-foreground">
        Find a clear next step for your health concern.
      </h1>
      <p className="text-[15px] text-muted-foreground mt-2 leading-relaxed">
        Share a few details, review your answers, and receive general guidance for what to do next.
      </p>

      <div className="mt-7 divide-y divide-border border-y border-border">
        <TrustRow>Educational guidance only</TrustRow>
        <TrustRow>Not a medical diagnosis</TrustRow>
        <TrustRow>Your information stays private</TrustRow>
      </div>

      <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft text-accent-foreground">
          <Check className="h-4 w-4" aria-hidden="true" />
        </span>
        7 focused steps, with a chance to review before guidance
      </p>

      <div className="flex-1" />

      <div className="space-y-3 mt-6">
        <PrimaryButton onClick={onStart}>
          <ArrowRight className="h-4 w-4" /> Start assessment
        </PrimaryButton>
        <p className="text-center text-xs text-muted-foreground">Available in English • Hausa</p>
      </div>
    </>
  );
}

function TrustRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center gap-3 py-2">
      <span className="h-7 w-7 rounded-full bg-primary-soft grid place-items-center shrink-0">
        <Check className="h-4 w-4 text-primary" strokeWidth={3} />
      </span>
      <p className="text-sm font-semibold text-foreground">{children}</p>
    </div>
  );
}

/* -------------------- Step 1: Who -------------------- */

const WHO_OPTIONS: { v: Who; label: string; sub: string; icon: ReactNode }[] = [
  { v: "me", label: "Me", sub: "I need guidance for myself", icon: <User className="h-5 w-5" /> },
  { v: "child", label: "My Child", sub: "A child in my care", icon: <Baby className="h-5 w-5" /> },
  { v: "family", label: "Another Family Member", sub: "Spouse, parent or relative", icon: <Users className="h-5 w-5" /> },
];

function WhoStep({ value, onSelect }: { value?: Who; onSelect: (v: Who) => void }) {
  return (
    <>
      <StepHeader eyebrow="Step 1" title="Who needs help today?" sub="Choose the person you'd like guidance for." />
      <div className="space-y-3">
        {WHO_OPTIONS.map((o) => (
          <OptionCard
            key={o.v}
            label={o.label}
            sub={o.sub}
            icon={o.icon}
            active={value === o.v}
            onClick={() => onSelect(o.v)}
          />
        ))}
      </div>
    </>
  );
}

/* -------------------- Step 2: Age -------------------- */

const AGE_OPTIONS: { v: Age; label: string; sub: string }[] = [
  { v: "infant", label: "Infant", sub: "0 – 1 year" },
  { v: "child", label: "Child", sub: "2 – 12 years" },
  { v: "teen", label: "Teenager", sub: "13 – 17 years" },
  { v: "adult", label: "Adult", sub: "18 – 59 years" },
  { v: "older", label: "Older Adult", sub: "60+ years" },
];

function AgeStep({ value, onSelect }: { value?: Age; onSelect: (v: Age) => void }) {
  return (
    <>
      <StepHeader eyebrow="Step 2" title="What is their age group?" />
      <div className="space-y-3">
        {AGE_OPTIONS.map((o) => (
          <OptionCard
            key={o.v}
            label={o.label}
            sub={o.sub}
            active={value === o.v}
            onClick={() => onSelect(o.v)}
          />
        ))}
      </div>
    </>
  );
}

/* -------------------- Step 3: Concern -------------------- */

const CONCERNS: { v: string; icon: ReactNode; tint: string }[] = [
  { v: "Fever", icon: <Thermometer className="h-5 w-5" />, tint: "bg-destructive-soft text-destructive" },
  { v: "Cough", icon: <Wind className="h-5 w-5" />, tint: "bg-secondary-soft text-secondary" },
  { v: "Difficulty Breathing", icon: <Activity className="h-5 w-5" />, tint: "bg-destructive-soft text-destructive" },
  { v: "Headache", icon: <Ear className="h-5 w-5" />, tint: "bg-accent-soft text-accent-foreground" },
  { v: "Vomiting", icon: <Droplets className="h-5 w-5" />, tint: "bg-secondary-soft text-secondary" },
  { v: "Diarrhea", icon: <Droplets className="h-5 w-5" />, tint: "bg-secondary-soft text-secondary" },
  { v: "Body Pain", icon: <HeartPulse className="h-5 w-5" />, tint: "bg-primary-soft text-primary" },
  { v: "Pregnancy Concern", icon: <Heart className="h-5 w-5" />, tint: "bg-accent-soft text-accent-foreground" },
  { v: "Skin Problem", icon: <Stethoscope className="h-5 w-5" />, tint: "bg-accent-soft text-accent-foreground" },
  { v: "Mental Wellbeing", icon: <Heart className="h-5 w-5" />, tint: "bg-primary-soft text-primary" },
  { v: "Other", icon: <MoreHorizontal className="h-5 w-5" />, tint: "bg-muted text-foreground" },
];

function ConcernStep({ value, onSelect }: { value?: string; onSelect: (v: string) => void }) {
  const [q, setQ] = useState("");
  const list = useMemo(
    () => CONCERNS.filter((c) => c.v.toLowerCase().includes(q.trim().toLowerCase())),
    [q]
  );
  return (
    <>
      <StepHeader eyebrow="Step 3" title="What is the main concern?" sub="Pick the symptom that worries you most." />

      <div className="relative mb-4">
        <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          aria-label="Search health concerns"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search symptoms"
          className="w-full h-12 rounded-2xl bg-card border border-border pl-11 pr-4 text-sm font-medium outline-none focus:border-primary/60"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {list.map((c) => {
          const active = value === c.v;
          return (
            <button
              key={c.v}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(c.v)}
              className={`tap-target min-h-28 rounded-2xl border-2 p-4 text-left flex flex-col gap-3 transition-colors ${
                active
                  ? "border-brand-lime bg-accent-soft"
                  : "border-border bg-card hover:border-primary/50"
              }`}
            >
              <span className={`h-11 w-11 rounded-2xl grid place-items-center ${c.tint}`}>
                {c.icon}
              </span>
              <span className="font-bold text-[14px] leading-tight text-foreground">{c.v}</span>
            </button>
          );
        })}
        {list.length === 0 && (
          <p className="col-span-2 text-sm text-muted-foreground text-center py-6">
            No matches. Try a different word.
          </p>
        )}
      </div>

      <button type="button" className="mt-5 tap-target inline-flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-sm font-semibold text-muted-foreground self-start">
        <Mic className="h-4 w-4" /> Describe with voice (coming soon)
      </button>
    </>
  );
}

/* -------------------- Step 4: Duration -------------------- */

const DURATIONS: { v: Duration; label: string; sub: string }[] = [
  { v: "today", label: "Today", sub: "Just started" },
  { v: "1-2", label: "1 – 2 Days", sub: "Recently began" },
  { v: "3-7", label: "3 – 7 Days", sub: "Ongoing this week" },
  { v: "week+", label: "More than a Week", sub: "Persistent" },
];

function DurationStep({ value, onSelect }: { value?: Duration; onSelect: (v: Duration) => void }) {
  return (
    <>
      <StepHeader eyebrow="Step 4" title="How long has this been happening?" />
      <div className="space-y-3">
        {DURATIONS.map((o) => (
          <OptionCard
            key={o.v}
            label={o.label}
            sub={o.sub}
            active={value === o.v}
            onClick={() => onSelect(o.v)}
          />
        ))}
      </div>
    </>
  );
}

/* -------------------- Step 5: Severity -------------------- */

const SEVERITIES: { v: Severity; label: string; sub: string; dot: string }[] = [
  { v: "very-mild", label: "Very Mild", sub: "Barely noticeable, active as usual", dot: "bg-success" },
  { v: "mild", label: "Mild", sub: "Some discomfort, still eating and playing", dot: "bg-primary" },
  { v: "moderate", label: "Moderate", sub: "Uncomfortable, hard to sleep or eat", dot: "bg-warning" },
  { v: "severe", label: "Severe", sub: "Cannot do normal activities", dot: "bg-accent" },
  { v: "emergency", label: "Emergency", sub: "Very worrying, needs urgent help", dot: "bg-danger" },
];

function SeverityStep({
  value,
  onSelect,
}: {
  value?: Severity;
  onSelect: (v: Severity) => void;
}) {
  return (
    <>
      <StepHeader eyebrow="Step 5" title="How severe is it right now?" sub="Choose what best describes how they feel." />
      <div className="space-y-3">
        {SEVERITIES.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onSelect(o.v)}
            className={`w-full tap-target rounded-2xl border-2 px-4 py-4 text-left flex items-center gap-4 transition-colors ${
              value === o.v
                ? "border-brand-lime bg-accent-soft"
                : "border-border bg-card hover:border-primary/50"
            }`}
          >
            <span className={`h-3 w-3 rounded-full ${o.dot} shrink-0`} />
            <div className="flex-1">
              <p className="font-bold text-foreground text-[15px]">{o.label}</p>
              <p className="text-sm text-muted-foreground mt-0.5 leading-snug">{o.sub}</p>
            </div>
            {value === o.v && <Check className="h-5 w-5 text-primary" strokeWidth={3} />}
          </button>
        ))}
      </div>
    </>
  );
}

/* -------------------- Step 6: Danger signs -------------------- */

const DANGERS = [
  "Difficulty breathing",
  "Loss of consciousness",
  "Convulsions",
  "Heavy bleeding",
  "Chest pain",
  "Severe dehydration",
  "High fever in infant",
  "Persistent vomiting",
];

function DangerStep({
  value,
  onChange,
  onNext,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  onNext: () => void;
}) {
  function toggle(s: string) {
    onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  }
  const none = value.length === 0;
  return (
    <>
      <StepHeader
        eyebrow="Step 6"
        title="Any danger signs right now?"
        sub="Tap any that apply. If none, continue."
      />

      <div className="space-y-2.5">
        {DANGERS.map((d) => {
          const active = value.includes(d);
          return (
            <button
              key={d}
              type="button"
              role="checkbox"
              aria-checked={active}
              onClick={() => toggle(d)}
              className={`w-full tap-target rounded-2xl border-2 px-4 py-3 text-left flex items-center gap-3 transition-all ${
                active
                  ? "border-destructive bg-destructive-soft"
                  : "border-border bg-card hover:border-destructive/40"
              }`}
            >
              <span
                className={`h-6 w-6 rounded-md border-2 grid place-items-center shrink-0 ${
                  active ? "bg-destructive border-destructive" : "border-border"
                }`}
              >
                {active && <Check className="h-4 w-4 text-destructive-foreground" strokeWidth={3} />}
              </span>
              <span className="font-semibold text-[14.5px] text-foreground">{d}</span>
            </button>
          );
        })}
      </div>

      {!none && (
        <div className="mt-5 rounded-2xl bg-destructive-soft border border-destructive/30 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <p className="text-[13px] font-semibold text-destructive leading-snug">
            A danger sign is selected. These signs can be urgent. Continue to see the next step; if the person is in immediate danger, seek emergency care now.
          </p>
        </div>
      )}

      <div className="flex-1" />
      <div className="mt-6">
        <PrimaryButton onClick={onNext}>
          {none ? "No danger signs — continue" : "Continue"}
          <ArrowRight className="h-4 w-4" />
        </PrimaryButton>
      </div>
    </>
  );
}

/* -------------------- Step 7: Review -------------------- */

function labelForWho(w?: Who) {
  return w === "me" ? "Myself" : w === "child" ? "My child" : w === "family" ? "Family member" : "—";
}
function labelForAge(a?: Age) {
  return AGE_OPTIONS.find((o) => o.v === a)?.label ?? "—";
}
function labelForDuration(d?: Duration) {
  return DURATIONS.find((o) => o.v === d)?.label ?? "—";
}
function labelForSeverity(s?: Severity) {
  return SEVERITIES.find((o) => o.v === s)?.label ?? "—";
}

function ReviewStep({
  answers,
  onConfirm,
  onEdit,
}: {
  answers: Answers;
  onConfirm: () => void;
  onEdit: (step: number) => void;
}) {
  const rows = [
    { label: "Who needs help", value: labelForWho(answers.who), step: 1 },
    { label: "Age", value: labelForAge(answers.age), step: 2 },
    { label: "Main concern", value: answers.concern ?? "—", step: 3 },
    { label: "Duration", value: labelForDuration(answers.duration), step: 4 },
    { label: "Severity", value: labelForSeverity(answers.severity), step: 5 },
    {
      label: "Danger signs",
      value: answers.dangers.length ? answers.dangers.join(", ") : "None reported",
      step: 6,
    },
  ];
  return (
    <>
      <StepHeader
        eyebrow="Review"
        title="Let's confirm your answers"
        sub="Tap Edit to change anything before we prepare your guidance."
      />
      <div className="space-y-2.5">
        {rows.map((r) => (
          <div key={r.label} className="card-elevated p-4 flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                {r.label}
              </p>
              <p className="mt-1 font-semibold text-foreground text-[15px] leading-snug break-words">
                {r.value}
              </p>
            </div>
            <button
              onClick={() => onEdit(r.step)}
              aria-label={`Edit ${r.label.toLowerCase()}`}
              className="tap-target text-xs font-bold text-primary rounded-xl px-3 py-1.5 bg-primary-soft"
            >
              Edit
            </button>
          </div>
        ))}
      </div>
      <div className="flex-1" />
      <div className="mt-6 space-y-3">
        <PrimaryButton onClick={onConfirm}>
          See your next best step <ArrowRight className="h-4 w-4" />
        </PrimaryButton>
        <MedicalDisclaimer />
      </div>
    </>
  );
}

/* -------------------- Step 8: Analyzing transition -------------------- */

function AnalyzingStep({ onDone }: { onDone: () => void }) {
  const steps = [
    "Understanding your symptoms",
    "Checking for warning signs",
    "Preparing your next best step",
  ];
  const [done, setDone] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    steps.forEach((_, i) => {
      timers.push(setTimeout(() => setDone(i + 1), 700 * (i + 1)));
    });
    timers.push(setTimeout(onDone, 700 * steps.length + 500));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
      <div className="relative h-24 w-24 mb-8">
        <span className="absolute inset-0 rounded-full bg-primary-soft animate-ping opacity-60" />
        <span className="absolute inset-2 rounded-full bg-primary-soft" />
        <span className="absolute inset-0 grid place-items-center">
          <Sparkles className="h-9 w-9 text-primary" strokeWidth={2.2} />
        </span>
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-primary">Lafiya Guide</p>
      <h1 className="mt-2 text-[26px] leading-tight font-extrabold tracking-tight text-foreground">
        Reviewing your responses
      </h1>
      <p className="mt-2 text-[14.5px] text-muted-foreground max-w-xs">
        We're preparing calm, careful guidance just for you.
      </p>

      <ul className="mt-8 w-full max-w-sm space-y-3">
        {steps.map((label, i) => {
          const complete = i < done;
          const active = i === done;
          return (
            <li
              key={label}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all duration-500 ${
                complete
                  ? "border-primary/30 bg-primary-soft opacity-100"
                  : active
                    ? "border-border bg-card opacity-100"
                    : "border-border bg-card opacity-40"
              }`}
            >
              <span
                className={`h-7 w-7 rounded-full grid place-items-center shrink-0 transition-colors ${
                  complete ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {complete ? (
                  <Check className="h-4 w-4" strokeWidth={3} />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-current animate-pulse" />
                )}
              </span>
              <span className="text-[14px] font-semibold text-foreground text-left">{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------- Step 9: Result / Recommendation -------------------- */

type Level = "green" | "yellow" | "red";

function classify(a: Answers): Level {
  if (a.dangers.length > 0) return "red";
  if (a.severity === "emergency") return "red";
  if (a.severity === "severe") return "red";
  if (
    a.age === "infant" &&
    (a.concern === "Fever" || a.concern === "Difficulty Breathing" || a.concern === "Diarrhea")
  )
    return "red";
  if (a.severity === "moderate") return "yellow";
  if (a.duration === "week+") return "yellow";
  if (a.concern === "Pregnancy Concern") return "yellow";
  return "green";
}

function ResultStep({ answers }: { answers: Answers }) {
  const level = classify(answers);
  const outcome = level === "red"
    ? { title: "Urgent medical care", detail: "Your answers indicate that urgent professional care is the safest next step.", icon: <Siren className="h-6 w-6" />, style: "border-destructive bg-destructive-soft text-destructive" }
    : level === "yellow"
      ? { title: "Visit a healthcare facility", detail: "A qualified health worker should assess the concern soon.", icon: <Stethoscope className="h-6 w-6" />, style: "border-accent bg-accent-soft text-accent-foreground" }
      : { title: "Home-care guidance", detail: "No immediate warning signs were reported. Keep monitoring how things change.", icon: <ShieldCheck className="h-6 w-6" />, style: "border-success bg-success-soft text-success" };
  return (
    <div className="animate-soft-in">
      <div className={`mt-3 border-l-4 p-4 ${outcome.style}`} role="status" aria-live="polite">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 shrink-0" aria-hidden="true">{outcome.icon}</span>
          <div>
            <p className="text-xs font-bold uppercase">Your next best step</p>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight text-foreground">{outcome.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-foreground">{outcome.detail}</p>
          </div>
        </div>
      </div>

      {level === "green" && <GreenCard />}
      {level === "yellow" && <YellowCard />}
      {level === "red" && <RedCard />}

      <WhyAccordion level={level} answers={answers} />

      <LearnMore level={level} concern={answers.concern} />

      <FamilyActions />

      <div className="mt-6">
        <MedicalDisclaimer />
      </div>
    </div>
  );
}

/* -------------------- Green (home care) -------------------- */

function GreenCard() {
  return (
    <div className="mt-4 rounded-2xl p-5 bg-card border border-success/40 animate-slide-up">
      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest bg-success-soft text-success rounded-full px-3 py-1">
        <ShieldCheck className="h-3.5 w-3.5" /> Recommendation
      </div>
      <h2 className="mt-3 text-[22px] font-extrabold text-foreground leading-tight">
        Home Care May Be Appropriate
      </h2>
      <p className="mt-2 text-muted-foreground text-[14.5px] leading-relaxed">
        Based on what you've shared, your symptoms do not currently suggest an immediate emergency.
        Continue to monitor symptoms carefully.
      </p>

      <ul className="mt-4 space-y-2.5">
        <TipRow tone="green">Drink enough clean water</TipRow>
        <TipRow tone="green">Rest and eat light, nutritious meals</TipRow>
        <TipRow tone="green">Continue monitoring symptoms</TipRow>
        <TipRow tone="green">Return if symptoms worsen</TipRow>
      </ul>

      <div className="mt-5 grid grid-cols-1 gap-2.5">
        <Link
          to="/library"
          className="tap-target rounded-2xl bg-primary text-primary-foreground font-bold text-[15px] flex items-center justify-center gap-2 py-3.5 shadow-lift active:scale-[0.98] transition"
        >
          <BookOpen className="h-4 w-4" /> Read Health Advice
        </Link>
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to="/finder"
            className="tap-target rounded-2xl bg-card border border-border font-semibold text-sm flex items-center justify-center gap-1.5 py-3 text-foreground"
          >
            <Pill className="h-4 w-4 text-primary" /> Nearby Pharmacy
          </Link>
          <button className="tap-target rounded-2xl bg-card border border-border font-semibold text-sm flex items-center justify-center gap-1.5 py-3 text-foreground">
            <Save className="h-4 w-4 text-primary" /> Save
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------- Yellow (visit clinic soon) -------------------- */

const NEARBY_FACILITIES = [
  {
    name: "Maiduguri Primary Health Centre",
    distance: "1.2 km",
    open: true,
    hours: "Open until 6:00 PM",
    phone: "+234 803 000 0001",
    eta: "6 min drive",
  },
  {
    name: "Shehu Sanda Kyarimi Clinic",
    distance: "2.8 km",
    open: true,
    hours: "Open 24 hours",
    phone: "+234 803 000 0002",
    eta: "12 min drive",
  },
];

function YellowCard() {
  return (
    <div className="mt-4 rounded-2xl p-5 bg-card border border-accent/60 animate-slide-up">
      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest bg-accent-soft text-accent-foreground rounded-full px-3 py-1">
        <Stethoscope className="h-3.5 w-3.5" /> Recommendation
      </div>
      <h2 className="mt-3 text-[22px] font-extrabold text-foreground leading-tight">
        Visit a Healthcare Facility Soon
      </h2>
      <p className="mt-2 text-muted-foreground text-[14.5px] leading-relaxed">
        Your symptoms should be assessed by a qualified healthcare professional within the next 24
        hours.
      </p>

      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Nearest facilities
      </p>
      <div className="mt-2 space-y-3">
        {NEARBY_FACILITIES.map((f) => (
          <FacilityCard key={f.name} f={f} />
        ))}
      </div>

      <Link
        to="/finder"
        className="mt-4 tap-target rounded-2xl bg-primary text-primary-foreground font-bold text-[15px] flex items-center justify-center gap-2 py-3.5 shadow-lift active:scale-[0.98] transition"
      >
        <MapPin className="h-4 w-4" /> View on Map
      </Link>
    </div>
  );
}

function FacilityCard({ f }: { f: (typeof NEARBY_FACILITIES)[number] }) {
  return (
    <div className="rounded-2xl border border-border bg-background/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-[15px] text-foreground leading-snug">{f.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
            <MapPin className="h-3 w-3" /> {f.distance} · {f.eta}
          </p>
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
            <Clock className="h-3 w-3" /> {f.hours}
          </p>
        </div>
        <span
          className={`text-[11px] font-bold rounded-full px-2 py-1 shrink-0 ${
            f.open ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"
          }`}
        >
          {f.open ? "Open" : "Closed"}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="tap-target rounded-xl bg-primary text-primary-foreground text-sm font-bold py-2.5 flex items-center justify-center gap-1.5">
          <Navigation className="h-4 w-4" /> Directions
        </button>
        <a
          href={`tel:${f.phone}`}
          className="tap-target rounded-xl bg-muted text-foreground text-sm font-bold py-2.5 flex items-center justify-center gap-1.5"
        >
          <Phone className="h-4 w-4" /> Call
        </a>
      </div>
    </div>
  );
}

/* -------------------- Red (immediate) -------------------- */

function RedCard() {
  return (
    <div className="mt-4 rounded-2xl border-2 border-destructive bg-destructive p-5 text-destructive-foreground animate-slide-up">
      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase bg-foreground/10 rounded-full px-3 py-1">
        <Siren className="h-3.5 w-3.5" /> Urgent
      </div>
      <h2 className="mt-3 text-[22px] font-extrabold leading-tight">
        Seek Immediate Medical Attention
      </h2>
      <p className="mt-2 text-destructive-foreground/90 text-[14.5px] leading-relaxed">
        Some of the symptoms you reported may require urgent medical assessment. Please act now — do
        not wait.
      </p>

      <a
        href="tel:112"
        className="mt-5 tap-target w-full rounded-2xl bg-card text-destructive font-extrabold text-lg flex items-center justify-center gap-2 py-4 active:scale-[0.98] transition"
      >
        <Phone className="h-5 w-5" /> Emergency Call · 112
      </a>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <EmergencyAction icon={<Ambulance className="h-5 w-5" />} label="Nearest Hospital" to="/finder" />
        <EmergencyAction icon={<MapPin className="h-5 w-5" />} label="Share Location" />
        <EmergencyAction icon={<Users className="h-5 w-5" />} label="Notify Contact" to="/emergency" />
        <EmergencyAction icon={<BookOpen className="h-5 w-5" />} label="Instructions" to="/emergency" />
      </div>

      <div className="mt-4 rounded-xl bg-foreground/10 p-4">
        <p className="text-[11px] font-bold uppercase text-destructive-foreground/80">
          Nearest emergency facility
        </p>
        <p className="mt-1 font-bold">UMTH Emergency Unit</p>
        <p className="text-xs text-destructive-foreground/85">3.4 km · Open 24 hours</p>
      </div>
    </div>
  );
}

function EmergencyAction({
  icon,
  label,
  to,
}: {
  icon: ReactNode;
  label: string;
  to?: string;
}) {
  const cls =
    "tap-target rounded-xl bg-foreground/10 hover:bg-foreground/20 px-3 py-3 flex flex-col items-start gap-1.5 text-destructive-foreground font-bold text-[13px] leading-tight text-left transition";
  if (to) {
    return (
      <Link to={to} className={cls}>
        {icon}
        {label}
      </Link>
    );
  }
  return (
    <button className={cls}>
      {icon}
      {label}
    </button>
  );
}

/* -------------------- Shared bits -------------------- */

function TipRow({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "white" }) {
  const isGreen = tone === "green";
  return (
    <li className="flex items-start gap-2.5">
      <span
        className={`h-5 w-5 rounded-full grid place-items-center shrink-0 mt-0.5 ${
          isGreen ? "bg-success-soft" : "bg-white/25"
        }`}
      >
        <Check className={`h-3 w-3 ${isGreen ? "text-success" : "text-white"}`} strokeWidth={3} />
      </span>
      <span className={`text-[14px] ${isGreen ? "text-foreground" : "text-white/95"}`}>{children}</span>
    </li>
  );
}

/* -------------------- Why this recommendation -------------------- */

function buildWhyReasons(a: Answers, level: Level): string[] {
  const reasons: string[] = [];
  if (a.dangers.length > 0) {
    reasons.push(`You reported ${a.dangers.length === 1 ? "a warning sign" : "warning signs"}: ${a.dangers.join(", ")}.`);
  }
  if (a.severity === "emergency" || a.severity === "severe") {
    reasons.push(`You described the symptoms as ${labelForSeverity(a.severity).toLowerCase()}.`);
  } else if (a.severity === "moderate") {
    reasons.push("You described the symptoms as moderate and uncomfortable.");
  }
  if (a.duration === "week+") {
    reasons.push("The symptoms have been going on for more than a week.");
  } else if (a.duration === "3-7") {
    reasons.push("The symptoms have been ongoing for several days.");
  }
  if (a.age === "infant") {
    reasons.push("The person affected is under 1 year old, so we take extra care.");
  }
  if (a.concern) {
    reasons.push(`The main concern you shared is ${a.concern.toLowerCase()}.`);
  }
  if (reasons.length === 0) {
    reasons.push(
      level === "green"
        ? "No danger signs were reported and the symptoms sound mild."
        : "Your answers suggest it is safer to seek professional guidance."
    );
  }
  return reasons;
}

function WhyAccordion({ level, answers }: { level: Level; answers: Answers }) {
  const [open, setOpen] = useState(false);
  const reasons = buildWhyReasons(answers, level);
  return (
    <div className="mt-5 card-elevated overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full tap-target px-4 py-4 flex items-center gap-3 text-left"
        aria-expanded={open}
      >
        <span className="h-9 w-9 rounded-xl bg-secondary-soft grid place-items-center shrink-0">
          <HeartPulse className="h-4 w-4 text-secondary" />
        </span>
        <span className="flex-1 font-bold text-foreground text-[15px]">
          Why did I receive this recommendation?
        </span>
        <ChevronDown
          className={`h-5 w-5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 -mt-1 animate-soft-in">
          <ul className="space-y-2.5 border-t border-border pt-4">
            {reasons.map((r) => (
              <li key={r} className="flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <span className="text-[14px] text-foreground leading-relaxed">{r}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
            This is guidance, not a diagnosis. A qualified health worker can give you a full
            assessment.
          </p>
        </div>
      )}
    </div>
  );
}

/* -------------------- Learn more articles -------------------- */

type Article = { title: string; category: string; read: string; icon: ReactNode; tint: string };

const ARTICLE_LIBRARY: Record<string, Article> = {
  fever: {
    title: "Managing Fever at Home",
    category: "Fever care",
    read: "4 min read",
    icon: <Thermometer className="h-7 w-7" aria-hidden="true" />,
    tint: "bg-destructive-soft",
  },
  malaria: {
    title: "Preventing Malaria This Season",
    category: "Prevention",
    read: "5 min read",
    icon: <ShieldCheck className="h-7 w-7" aria-hidden="true" />,
    tint: "bg-primary-soft",
  },
  water: {
    title: "Safe Drinking Water at Home",
    category: "Water & sanitation",
    read: "3 min read",
    icon: <Droplets className="h-7 w-7" aria-hidden="true" />,
    tint: "bg-secondary-soft",
  },
  dehydration: {
    title: "Recognising Dehydration Early",
    category: "Warning signs",
    read: "4 min read",
    icon: <Activity className="h-7 w-7" aria-hidden="true" />,
    tint: "bg-accent-soft",
  },
  breathing: {
    title: "When Breathing Feels Difficult",
    category: "Emergency care",
    read: "3 min read",
    icon: <Wind className="h-7 w-7" aria-hidden="true" />,
    tint: "bg-destructive-soft",
  },
  pregnancy: {
    title: "Safe Pregnancy Checkpoints",
    category: "Mother & child",
    read: "6 min read",
    icon: <Heart className="h-7 w-7" aria-hidden="true" />,
    tint: "bg-accent-soft",
  },
};

function pickArticles(concern?: string): Article[] {
  const lib = ARTICLE_LIBRARY;
  const c = concern?.toLowerCase() ?? "";
  if (c.includes("fever")) return [lib.fever, lib.malaria, lib.dehydration, lib.water];
  if (c.includes("breath")) return [lib.breathing, lib.fever, lib.malaria, lib.water];
  if (c.includes("diarr") || c.includes("vomit")) return [lib.dehydration, lib.water, lib.fever, lib.malaria];
  if (c.includes("pregnan")) return [lib.pregnancy, lib.water, lib.dehydration, lib.fever];
  return [lib.fever, lib.water, lib.malaria, lib.dehydration];
}

function LearnMore({ level: _level, concern }: { level: Level; concern?: string }) {
  const articles = pickArticles(concern);
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Learn more
          </p>
          <h3 className="font-bold text-foreground text-[17px] mt-0.5">Articles for your family</h3>
        </div>
        <Link to="/library" className="text-xs font-bold text-primary">
          See all
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {articles.map((a) => (
          <Link
            key={a.title}
            to="/library"
            className="card-elevated p-3 flex flex-col gap-3 active:scale-[0.98] transition"
          >
            <div className={`h-20 rounded-2xl grid place-items-center text-primary ${a.tint}`}>
              {a.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
                {a.category}
              </p>
              <p className="mt-1 font-bold text-foreground text-[13.5px] leading-tight line-clamp-2">
                {a.title}
              </p>
              <p className="mt-1.5 text-[11px] text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> {a.read}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* -------------------- Family actions -------------------- */

function FamilyActions() {
  return (
    <div className="mt-6">
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
        Care with your family
      </p>
      <div className="grid grid-cols-2 gap-3">
        <FamilyTile icon={<Share2 className="h-5 w-5" />} label="Share with Family" />
        <FamilyTile icon={<Wallet className="h-5 w-5" />} label="Save to Health Wallet" />
        <FamilyTile icon={<Bell className="h-5 w-5" />} label="Medication Reminder" to="/medications" />
        <FamilyTile icon={<CalendarClock className="h-5 w-5" />} label="Follow-up Reminder" />
      </div>
    </div>
  );
}

function FamilyTile({ icon, label, to }: { icon: ReactNode; label: string; to?: string }) {
  const inner = (
    <>
      <span className="h-10 w-10 rounded-2xl bg-primary-soft text-primary grid place-items-center">
        {icon}
      </span>
      <span className="font-bold text-[13.5px] text-foreground leading-tight">{label}</span>
    </>
  );
  const cls =
    "card-elevated p-4 flex flex-col gap-3 text-left active:scale-[0.98] transition tap-target";
  if (to) return <Link to={to} className={cls}>{inner}</Link>;
  return <button className={cls}>{inner}</button>;
}

