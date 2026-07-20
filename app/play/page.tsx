import type { Metadata } from "next";
import { GameLobby } from "@/src/components/games/GameLobby";

export const metadata: Metadata = {
  title: "Outcome mini-games",
  description: "Short, visual Year 7 science simulations for every released LifeLens outcome.",
};

export default function PlayPage() {
  return <GameLobby />;
}
