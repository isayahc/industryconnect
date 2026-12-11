import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import CategoryRail from "@/components/home/CategoryRail";
import FeaturedSpaces from "@/components/home/FeaturedSpaces";
import HowItWorks from "@/components/home/HowItWorks";
import CreatorBand from "@/components/home/CreatorBand";
import { listSpaces } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  loader: () => listSpaces({ data: { sort: "popular" } }),
  head: () => ({
    meta: [
      { title: "Imaginable Spaces — a marketplace for impossible places" },
      {
        name: "description",
        content:
          "Buy and sell spatial scenes that could never exist in the real world. Authored in the open-industries workbench, previewed in 3D, delivered as scene packages.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const spaces = Route.useLoaderData();
  return (
    <>
      <Hero space={spaces[0]} />
      <CategoryRail />
      <FeaturedSpaces spaces={spaces.slice(0, 6)} />
      <HowItWorks />
      <CreatorBand />
    </>
  );
}