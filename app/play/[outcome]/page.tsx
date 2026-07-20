import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameRenderer } from "@/src/components/games/GameRenderer";
import { outcomeBySlug, releasedOutcomeCatalogue } from "@/src/outcomes/catalogue";

type OutcomeGamePageProps = Readonly<{ params: Promise<{ outcome: string }> }>;

export function generateStaticParams() {
  return releasedOutcomeCatalogue.map((item) => ({ outcome: item.slug }));
}

export async function generateMetadata({ params }: OutcomeGamePageProps): Promise<Metadata> {
  const { outcome: slug } = await params;
  const outcome = outcomeBySlug(slug);
  if (!outcome) return { title: "Mini-game not found" };
  return {
    title: `${outcome.gameTitle} · Outcome ${outcome.code}`,
    description: outcome.gameSummary,
  };
}

export default async function OutcomeGamePage({ params }: OutcomeGamePageProps) {
  const { outcome: slug } = await params;
  const outcome = outcomeBySlug(slug);
  if (!outcome) notFound();
  return <GameRenderer outcome={outcome} />;
}
