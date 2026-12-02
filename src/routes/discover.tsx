import { createFileRoute } from "@tanstack/react-router";
import { Discovery } from "@/components/Discovery";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover courses — Eagle’s Eye" },
      {
        name: "description",
        content: "Filter reviewed course listings or ask in plain language for grounded catalogue matches.",
      },
    ],
  }),
  component: Discovery,
});
