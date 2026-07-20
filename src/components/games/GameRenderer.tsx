import { CellsGame } from "@/src/components/games/cells";
import { LivingWorldGame } from "@/src/components/games/living";
import { MicroscopyGame, type MicroscopyGameCode } from "@/src/components/games/microscopy/MicroscopyGame";
import { MiniGameShell } from "@/src/components/games/MiniGameShell";
import type { CellsGameCode } from "@/src/games/cells/outcome-games";
import type { LivingGameCode } from "@/src/games/living/outcome-games-living";
import type { ReleasedOutcome } from "@/src/outcomes/catalogue";

const livingCodes = new Set<ReleasedOutcome["code"]>(["3.1.1", "3.1.2", "3.1.3", "3.1.4", "3.1.5", "3.1.6"]);
const cellsCodes = new Set<ReleasedOutcome["code"]>(["3.2.1", "3.2.2", "3.2.3", "3.2.4", "3.2.6", "3.2.8", "3.2.9", "3.2.10"]);

export function GameRenderer({ outcome }: Readonly<{ outcome: ReleasedOutcome }>) {
  return (
    <MiniGameShell outcome={outcome}>
      {livingCodes.has(outcome.code) && <LivingWorldGame code={outcome.code as LivingGameCode} />}
      {cellsCodes.has(outcome.code) && <CellsGame code={outcome.code as CellsGameCode} />}
      {!livingCodes.has(outcome.code) && !cellsCodes.has(outcome.code) && (
        <MicroscopyGame code={outcome.code as MicroscopyGameCode} />
      )}
    </MiniGameShell>
  );
}
