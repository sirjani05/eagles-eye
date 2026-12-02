import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Wifi } from "lucide-react";
import {
  getMissingCourseDetails,
  type CatalogCourse,
} from "@/lib/catalog";

function formatPrice(price: number | null, currency: string): string {
  if (price === null) return "Ask provider for fees";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

export function CourseCard({ course }: { course: CatalogCourse }) {
  const missing = getMissingCourseDetails(course);
  const location = course.location || course.provider_location;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {course.course_type}
          </p>
          <h2 className="mt-2 text-lg font-semibold leading-snug text-foreground">
            {course.title}
          </h2>
        </div>
        <span className="shrink-0 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold capitalize text-primary">
          {course.format}
        </span>
      </div>

      <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
        {course.description || "The provider has not added a course description yet."}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Fee</dt>
          <dd className="mt-1 font-semibold text-foreground">
            {formatPrice(course.price, course.currency)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Duration</dt>
          <dd className="mt-1 font-medium text-foreground">
            {course.duration_weeks === null ? "Not listed" : `${course.duration_weeks} weeks`}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Schedule</dt>
          <dd className="mt-1 font-medium text-foreground">
            {course.schedule || "Not listed"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Location</dt>
          <dd className="mt-1 flex items-center gap-1 font-medium text-foreground">
            {course.format === "online" ? (
              <Wifi className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
            )}
            {location || (course.format === "online" ? "Online" : "Not listed")}
          </dd>
        </div>
      </dl>

      {missing.length > 0 && (
        <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-xs leading-5 text-muted-foreground">
          Missing from listing: {missing.join(", ")}. These details are not inferred.
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{course.provider_name}</p>
          <p className="text-xs text-muted-foreground">
            Catalogue record {course.id.slice(0, 8)}
          </p>
        </div>
        <Link
          to="/providers/$id"
          params={{ id: course.provider_id }}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          Provider
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
