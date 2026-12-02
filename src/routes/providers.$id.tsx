import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import {
  getPublicProvider,
  listProviderCourses,
  type PublicProvider,
} from "@/lib/catalog";
import type { CourseRow } from "@/lib/database.types";

export const Route = createFileRoute("/providers/$id")({
  head: () => ({
    meta: [{ title: "Education provider — Eagle’s Eye" }],
  }),
  component: ProviderPage,
});

function ProviderPage() {
  const { id } = Route.useParams();
  const [provider, setProvider] = useState<PublicProvider | null>(null);
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [profile, listings] = await Promise.all([
          getPublicProvider(id),
          listProviderCourses(id),
        ]);
        if (!active) return;
        setProvider(profile);
        setCourses(listings);
      } catch (cause: unknown) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load provider details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <p role="status" className="mx-auto max-w-7xl px-5 py-20 text-muted-foreground">Loading provider…</p>;
  }

  if (error) {
    return <p role="alert" className="mx-auto max-w-7xl px-5 py-20 text-destructive">{error}</p>;
  }

  if (!provider) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-20">
        <h1 className="text-2xl font-semibold">Provider not found</h1>
        <Link to="/discover" className="mt-4 inline-flex text-primary hover:underline">Back to courses</Link>
      </section>
    );
  }

  const websiteHref = provider.website
    ? /^https?:\/\//i.test(provider.website)
      ? provider.website
      : `https://${provider.website}`
    : null;

  return (
    <>
      <section className="border-b border-border bg-card/60">
        <div className="mx-auto w-full max-w-7xl px-5 py-12 lg:px-8">
          <Link to="/discover" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to courses
          </Link>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-3xl font-semibold text-primary-foreground">
              {provider.name.slice(0, 1).toLocaleUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{provider.name}</h1>
              {provider.location && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
                  {provider.location}
                </p>
              )}
              {provider.description && (
                <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">{provider.description}</p>
              )}
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {provider.contact_email && (
                  <a className="font-medium text-primary hover:underline" href={`mailto:${provider.contact_email}`}>
                    {provider.contact_email}
                  </a>
                )}
                {websiteHref && (
                  <a className="inline-flex items-center gap-1 font-medium text-primary hover:underline" href={websiteHref} target="_blank" rel="noreferrer">
                    Website
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">Published courses</p>
          <h2 className="mt-2 text-2xl font-semibold">Learn with {provider.name}</h2>
        </div>
        {courses.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
            No published courses listed yet.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={{
                  ...course,
                  provider_name: provider.name,
                  provider_location: provider.location,
                }}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
