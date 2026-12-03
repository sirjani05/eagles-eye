import type { ReactNode } from "react";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { BookOpen, ChevronRight } from "lucide-react";
import "../styles.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Eagle’s Eye — Discover courses from small education providers" },
      {
        name: "description",
        content:
          "Search structured course listings by location, price, schedule and format, or find grounded matches from the catalogue.",
      },
    ],
  }),
  notFoundComponent: NotFoundComponent,
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-border bg-card/90">
          <nav
            aria-label="Main navigation"
            className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 lg:px-8"
          >
            <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg">Eagle’s Eye</span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-6">
              <Link
                to="/discover"
                className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Discover
              </Link>
              <Link
                to="/for-providers"
                className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
              >
                For providers
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Provider sign in
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="border-t border-border bg-card">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <Link to="/" className="font-semibold text-foreground">
              Eagle’s Eye
            </Link>
            <p>
              A reviewed listing is not proof of provider accreditation or identity.
            </p>
          </div>
        </footer>
      </div>
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFoundComponent() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-20 text-center lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary">
        Page not found
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
        We couldn’t find that page.
      </h1>
      <p className="mt-3 text-muted-foreground">
        The link may be incorrect, or the page may have moved.
      </p>
      <Link
        to="/discover"
        className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
      >
        Discover courses
      </Link>
    </section>
  );
}
