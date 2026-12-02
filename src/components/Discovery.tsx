import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search, Sparkles } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import {
  findCourseMatches,
  listPublishedCourses,
  type CatalogCourse,
} from "@/lib/catalog";

const EXAMPLES = [
  "An affordable four-week coding bootcamp on weekends",
  "Online English course for work",
  "Maths revision classes in Bulawayo",
];

export function Discovery({ landing = false }: { landing?: boolean }) {
  const [courses, setCourses] = useState<CatalogCourse[]>([]);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [courseType, setCourseType] = useState("");
  const [format, setFormat] = useState("");
  const [schedule, setSchedule] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listPublishedCourses()
      .then((data) => {
        if (active) setCourses(data);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load catalogue listings.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const matches = useMemo(
    () =>
      findCourseMatches(courses, {
        query,
        location,
        courseType,
        format,
        schedule,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      }),
    [courses, query, location, courseType, format, schedule, maxPrice],
  );
  const courseTypes = useMemo(
    () => [...new Set(courses.map((course) => course.course_type))].sort(),
    [courses],
  );
  const resetFilters = () => {
    setQuery("");
    setLocation("");
    setCourseType("");
    setFormat("");
    setSchedule("");
    setMaxPrice("");
  };

  return (
    <>
      <section className={landing ? "relative overflow-hidden" : "border-b border-border bg-card/60"}>
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:py-18 lg:px-8 lg:py-20">
          {landing ? (
            <div className="mx-auto max-w-4xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-primary shadow-sm">
                <Sparkles className="size-4" aria-hidden="true" />
                Education discovery, built on real data
              </p>
              <h1 className="mt-7 text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-6xl">
                Making education opportunities{" "}
                <span className="text-primary">visible.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
                Compare fees, schedules and formats from small providers in one place—or describe what you want to learn and find grounded matches from the catalogue.
              </p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">
                Explore the catalogue
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Discover courses
              </h1>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Filter reviewed listings or describe what you need in your own words.
              </p>
            </div>
          )}

          <div className="mx-auto mt-9 max-w-5xl rounded-3xl border border-border bg-card p-4 shadow-lg sm:p-6">
            <label htmlFor="course-search" className="mb-2 block text-sm font-semibold">
              Ask in your words
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  id="course-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.currentTarget.value)}
                  placeholder="What would you like to learn?"
                  className="h-12 w-full rounded-xl border border-border bg-background pl-12 pr-4 text-sm outline-none transition focus:border-primary"
                />
              </div>
              <button
                type="button"
                onClick={() => document.getElementById("catalogue-results")?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Find courses
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" aria-label="Example searches">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuery(example)}
                  className="rounded-full border border-border px-3 py-1.5 text-left text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                >
                  {example}
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-5">
              <label className="text-xs font-medium text-muted-foreground">
                Location
                <input
                  value={location}
                  onChange={(event) => setLocation(event.currentTarget.value)}
                  placeholder="Any location"
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
              <label className="text-xs font-medium text-muted-foreground">
                Course type
                <select
                  value={courseType}
                  onChange={(event) => setCourseType(event.currentTarget.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="">Any type</option>
                  {courseTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
              <label className="text-xs font-medium text-muted-foreground">
                Format
                <select
                  value={format}
                  onChange={(event) => setFormat(event.currentTarget.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="">Any format</option>
                  <option value="online">Online</option>
                  <option value="in-person">In-person</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </label>
              <label className="text-xs font-medium text-muted-foreground">
                Schedule
                <input
                  value={schedule}
                  onChange={(event) => setSchedule(event.currentTarget.value)}
                  placeholder="Any schedule"
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
              <label className="text-xs font-medium text-muted-foreground">
                Maximum fee
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.currentTarget.value)}
                  placeholder="No limit"
                  className="mt-1.5 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
                />
              </label>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
              <p className="inline-flex items-center gap-1.5">
                <BookOpen className="size-3.5" aria-hidden="true" />
                Matches use catalogue fields only; missing facts are never inferred.
              </p>
              <button type="button" onClick={resetFilters} className="font-semibold text-primary hover:underline">
                Clear filters
              </button>
            </div>
          </div>
        </div>
      </section>

      {landing && (
        <section className="border-y border-border bg-card/60">
          <div className="mx-auto grid w-full max-w-7xl gap-6 px-5 py-8 text-center sm:grid-cols-3 lg:px-8">
            <div><p className="text-lg font-semibold">Structured listings</p><p className="mt-1 text-sm text-muted-foreground">Compare clear course details.</p></div>
            <div><p className="text-lg font-semibold">Grounded matching</p><p className="mt-1 text-sm text-muted-foreground">Every match points to a real catalogue record.</p></div>
            <div><p className="text-lg font-semibold">Reviewed before publishing</p><p className="mt-1 text-sm text-muted-foreground">Course listings pass a moderation step.</p></div>
          </div>
        </section>
      )}

      <section id="catalogue-results" className="mx-auto w-full max-w-7xl px-5 py-12 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {query ? "Matches from the catalogue" : landing ? "Explore reviewed courses" : "Available courses"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading ? "Loading catalogue…" : `${matches.length} listing${matches.length === 1 ? "" : "s"} found`}
            </p>
          </div>
          <p className="max-w-sm text-right text-xs leading-5 text-muted-foreground">
            Reviewed listings are not proof of provider accreditation or identity.
          </p>
        </div>

        {error ? (
          <div role="alert" className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-destructive">
            {error}
          </div>
        ) : loading ? (
          <p role="status" className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
            Loading…
          </p>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/70 p-10 text-center">
            <h3 className="text-lg font-semibold">No matching listings yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Try a broader search or clear a filter. We only show matches supported by stored course details.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {(landing ? matches.slice(0, 6) : matches).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
