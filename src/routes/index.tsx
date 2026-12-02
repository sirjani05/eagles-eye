import { createFileRoute } from "@tanstack/react-router";
import { Discovery } from "@/components/Discovery";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Eagle’s Eye — Find your next course" },
      {
        name: "description",
        content: "Search and compare reviewed courses from small education providers.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return <Discovery landing />;
}
