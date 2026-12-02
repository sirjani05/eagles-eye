import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpenCheck, CircleDollarSign, Store } from "lucide-react";

export const Route = createFileRoute("/for-providers")({
  head: () => ({
    meta: [
      { title: "For education providers — Eagle’s Eye" },
      {
        name: "description",
        content: "Create a provider profile and reach learners with structured course listings.",
      },
    ],
  }),
  component: ForProvidersPage,
});

function ForProvidersPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">
            For schools, bootcamps and tutors
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Reach learners looking for what you teach.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
            Build one reusable provider profile, publish structured course information and keep your listings up to date.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90"
            >
              Create provider account
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to="/discover"
              className="rounded-xl border border-border bg-card px-5 py-3 font-semibold hover:border-primary"
            >
              Browse the catalogue
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold">Simple tools for independent providers</h2>
          <div className="mt-6 space-y-5">
            <Feature icon={<Store />} title="A reusable profile" description="Share your location, website and contact email in one place." />
            <Feature icon={<BookOpenCheck />} title="Clear course listings" description="Add type, schedule, format, duration and price so learners can compare." />
            <Feature icon={<CircleDollarSign />} title="No paid placement" description="Give learners useful details without ads or hidden ranking boosts." />
          </div>
          <p className="mt-7 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
            Provider phone numbers are private to the signed-in profile owner and are never shown on public pages.
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-primary [&>svg]:size-5">
        {icon}
      </span>
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
