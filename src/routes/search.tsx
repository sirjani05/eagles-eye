import { createFileRoute } from "@tanstack/react-router";
import { Discovery } from "@/components/Discovery";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [{ title: "Discover courses — Eagle’s Eye" }],
  }),
  component: Discovery,
});
