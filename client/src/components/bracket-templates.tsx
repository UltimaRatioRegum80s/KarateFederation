import { Badge } from "@/components/ui/badge";
import { Trophy, Award, Users } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BracketSlot {
  seed?: number;
  name: string;
  club?: string;
}

type MatchResult = "tbd" | "winner" | "bye";

interface Match {
  id: string;
  round: number;
  position: number;
  topSlot: BracketSlot;
  bottomSlot: BracketSlot;
  result: MatchResult;
  winner?: string;
}

interface BracketTemplateProps {
  categoryName?: string;
  discipline?: string;
  eventTitle?: string;
  entrants?: BracketSlot[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function makePlaceholderSlots(count: number): BracketSlot[] {
  return Array.from({ length: count }, (_, i) => ({
    seed: i + 1,
    name: `Athlete ${i + 1}`,
    club: `Club ${String.fromCharCode(65 + (i % 8))}`,
  }));
}

function SlotBox({ slot, isWinner = false, isBye = false }: { slot: BracketSlot; isWinner?: boolean; isBye?: boolean }) {
  return (
    <div
      className={[
        "flex items-center gap-2 px-3 py-1.5 rounded text-xs border min-w-[160px] max-w-[200px]",
        isBye ? "bg-slate-700/30 border-slate-700 text-slate-500 italic" : "",
        isWinner ? "bg-blue-700/30 border-blue-500 text-blue-100 font-semibold" : "",
        !isBye && !isWinner ? "bg-slate-800 border-slate-600 text-slate-300" : "",
      ].join(" ")}
    >
      {slot.seed !== undefined && (
        <span className={`font-mono w-5 text-center shrink-0 ${isWinner ? "text-blue-300" : "text-amber-400"}`}>
          {slot.seed}
        </span>
      )}
      <div className="min-w-0">
        <div className="truncate">{slot.name}</div>
        {slot.club && <div className="truncate text-slate-500 text-[10px]">{slot.club}</div>}
      </div>
    </div>
  );
}

function MatchBox({ match }: { match: Match }) {
  const byeMatch = match.bottomSlot.name === "BYE";
  return (
    <div className="flex flex-col gap-0.5">
      <SlotBox slot={match.topSlot} isWinner={!byeMatch && match.winner === match.topSlot.name} />
      <div className="h-px bg-slate-700 mx-2" />
      <SlotBox
        slot={match.bottomSlot}
        isBye={byeMatch}
        isWinner={!byeMatch && match.winner === match.bottomSlot.name}
      />
    </div>
  );
}

function BracketHeader({
  categoryName,
  discipline,
  eventTitle,
  entrantCount,
  formatLabel,
}: {
  categoryName?: string;
  discipline?: string;
  eventTitle?: string;
  entrantCount: number;
  formatLabel: string;
}) {
  return (
    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
      <div>
        <div className="text-white font-semibold text-sm">{categoryName || "Sample Category"}</div>
        {eventTitle && <div className="text-slate-400 text-xs">{eventTitle}</div>}
      </div>
      <div className="flex items-center gap-2">
        {discipline && (
          <Badge variant="outline" className="text-xs capitalize">
            {discipline}
          </Badge>
        )}
        <Badge className="bg-slate-700 text-slate-300 text-xs">{entrantCount} athletes</Badge>
        <Badge className="bg-blue-700/40 text-blue-300 text-xs">{formatLabel}</Badge>
      </div>
    </div>
  );
}

// ─── Single Elimination ────────────────────────────────────────────────────────

function buildEliminationRounds(slots: BracketSlot[]): Match[][] {
  const rounds: Match[][] = [];
  let currentSlots = [...slots];

  // Pad to next power of 2 with BYEs
  const targetSize = Math.pow(2, Math.ceil(Math.log2(Math.max(currentSlots.length, 2))));
  while (currentSlots.length < targetSize) {
    currentSlots.push({ name: "BYE" });
  }

  let round = 1;
  while (currentSlots.length > 1) {
    const roundMatches: Match[] = [];
    for (let i = 0; i < currentSlots.length; i += 2) {
      const top = currentSlots[i];
      const bottom = currentSlots[i + 1];
      const byeMatch = bottom.name === "BYE";
      roundMatches.push({
        id: `r${round}-m${i / 2 + 1}`,
        round,
        position: i / 2,
        topSlot: top,
        bottomSlot: bottom,
        result: byeMatch ? "winner" : "tbd",
        winner: byeMatch ? top.name : undefined,
      });
    }
    rounds.push(roundMatches);
    currentSlots = roundMatches.map((m) => ({ name: m.winner ?? "TBD" }));
    round++;
  }
  return rounds;
}

export function SingleEliminationBracket({ categoryName, discipline, eventTitle, entrants }: BracketTemplateProps) {
  const slots = entrants ?? makePlaceholderSlots(8);
  const rounds = buildEliminationRounds(slots);
  const roundLabels = ["R1", "R2", "QF", "SF", "Final"];

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-4 overflow-x-auto">
      <BracketHeader
        categoryName={categoryName}
        discipline={discipline}
        eventTitle={eventTitle}
        entrantCount={slots.length}
        formatLabel="Single Elimination"
      />
      <div className="flex gap-6 items-start min-w-max">
        {rounds.map((roundMatches, ri) => (
          <div key={ri} className="flex flex-col gap-4">
            <div className="text-xs text-slate-500 font-medium text-center mb-1">
              {roundLabels[Math.max(0, roundLabels.length - rounds.length + ri)]}
            </div>
            <div className="flex flex-col" style={{ gap: `${Math.pow(2, ri) * 12}px` }}>
              {roundMatches.map((match) => (
                <MatchBox key={match.id} match={match} />
              ))}
            </div>
          </div>
        ))}
        <div className="flex flex-col">
          <div className="text-xs text-slate-500 font-medium text-center mb-1">Champion</div>
          <div className="flex items-center gap-2 px-3 py-2 rounded border border-amber-500/50 bg-amber-700/10 min-w-[160px]">
            <Trophy className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="text-amber-300 text-xs font-semibold">Winner</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Repechage (Elimination + Bronze consolation) ──────────────────────────────

export function RepechageBracket({ categoryName, discipline, eventTitle, entrants }: BracketTemplateProps) {
  const slots = entrants ?? makePlaceholderSlots(8);
  const mainRounds = buildEliminationRounds(slots);

  const sfRound = mainRounds[mainRounds.length - 2];
  const bronzeSlots: BracketSlot[] = sfRound
    ? sfRound.map((m) => ({ name: `Loser of ${m.id}` }))
    : [{ name: "SF Loser A" }, { name: "SF Loser B" }];

  const bronzeMatch: Match = {
    id: "bronze",
    round: mainRounds.length,
    position: 0,
    topSlot: bronzeSlots[0] ?? { name: "SF Loser A" },
    bottomSlot: bronzeSlots[1] ?? { name: "SF Loser B" },
    result: "tbd",
  };

  const roundLabels = ["R1", "R2", "QF", "SF", "Final"];

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-4 overflow-x-auto">
      <BracketHeader
        categoryName={categoryName}
        discipline={discipline}
        eventTitle={eventTitle}
        entrantCount={slots.length}
        formatLabel="Elimination + Repechage"
      />
      <div className="flex gap-6 items-start min-w-max">
        {mainRounds.map((roundMatches, ri) => (
          <div key={ri} className="flex flex-col gap-4">
            <div className="text-xs text-slate-500 font-medium text-center mb-1">
              {roundLabels[Math.max(0, roundLabels.length - mainRounds.length + ri)]}
            </div>
            <div className="flex flex-col" style={{ gap: `${Math.pow(2, ri) * 12}px` }}>
              {roundMatches.map((match) => (
                <MatchBox key={match.id} match={match} />
              ))}
            </div>
          </div>
        ))}
        <div className="flex flex-col gap-3">
          <div className="text-xs text-slate-500 font-medium text-center mb-1">Medals</div>
          <div className="flex items-center gap-2 px-3 py-2 rounded border border-amber-500/50 bg-amber-700/10 min-w-[150px]">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span className="text-amber-300 text-xs font-semibold">Gold</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded border border-slate-500/50 bg-slate-700/20 min-w-[150px]">
            <Award className="h-4 w-4 text-slate-300" />
            <span className="text-slate-300 text-xs font-semibold">Silver</span>
          </div>
          <div className="mt-2">
            <div className="text-xs text-amber-600 font-medium mb-1 flex items-center gap-1">
              <Award className="h-3 w-3" /> Bronze Match
            </div>
            <MatchBox match={bronzeMatch} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Round Robin ───────────────────────────────────────────────────────────────

function buildRoundRobinRounds(slots: BracketSlot[]): Array<Array<{ a: BracketSlot; b: BracketSlot }>> {
  const pSlots = slots.length % 2 === 0 ? slots : [...slots, { name: "BYE" }];
  const pn = pSlots.length;
  const fixed = pSlots[pn - 1];
  const rotating = pSlots.slice(0, pn - 1);

  const rounds: Array<Array<{ a: BracketSlot; b: BracketSlot }>> = [];

  for (let r = 0; r < pn - 1; r++) {
    const roundPairs: Array<{ a: BracketSlot; b: BracketSlot }> = [];
    roundPairs.push({ a: fixed, b: rotating[r % rotating.length] });
    for (let i = 1; i < pn / 2; i++) {
      const aIdx = (r + i) % rotating.length;
      const bIdx = (r + rotating.length - i) % rotating.length;
      roundPairs.push({ a: rotating[aIdx], b: rotating[bIdx] });
    }
    rounds.push(roundPairs);
  }

  return rounds;
}

export function RoundRobinBracket({ categoryName, discipline, eventTitle, entrants }: BracketTemplateProps) {
  const slots = entrants ?? makePlaceholderSlots(5);
  const rounds = buildRoundRobinRounds(slots);

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-4 overflow-x-auto">
      <BracketHeader
        categoryName={categoryName}
        discipline={discipline}
        eventTitle={eventTitle}
        entrantCount={slots.length}
        formatLabel="Round Robin"
      />

      <div className="mb-4">
        <div className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wide">Standings</div>
        <table className="text-xs w-full min-w-max border-collapse">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left px-2 py-1 text-slate-500">#</th>
              <th className="text-left px-2 py-1 text-slate-400">Athlete</th>
              <th className="text-left px-2 py-1 text-slate-400">Club</th>
              <th className="text-center px-2 py-1 text-slate-400">W</th>
              <th className="text-center px-2 py-1 text-slate-400">L</th>
              <th className="text-center px-2 py-1 text-slate-400">Pts</th>
            </tr>
          </thead>
          <tbody>
            {slots.map((slot, i) => (
              <tr key={i} className="border-b border-slate-800 hover:bg-slate-800/40">
                <td className="px-2 py-1 text-amber-400 font-mono">{i + 1}</td>
                <td className="px-2 py-1 text-white">{slot.name}</td>
                <td className="px-2 py-1 text-slate-400">{slot.club || "—"}</td>
                <td className="px-2 py-1 text-center text-slate-400">—</td>
                <td className="px-2 py-1 text-center text-slate-400">—</td>
                <td className="px-2 py-1 text-center text-slate-400">—</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <div className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wide">Round Schedule</div>
        <div className="flex gap-4 overflow-x-auto">
          {rounds.map((roundPairs, ri) => (
            <div key={ri} className="shrink-0">
              <div className="text-[10px] text-slate-500 mb-1 text-center">Round {ri + 1}</div>
              <div className="flex flex-col gap-1">
                {roundPairs
                  .filter((p) => p.a.name !== "BYE" && p.b.name !== "BYE")
                  .map((p, mi) => (
                    <div
                      key={mi}
                      className="flex items-center gap-1 text-xs bg-slate-800 border border-slate-700 rounded px-2 py-1 min-w-[220px]"
                    >
                      <span className="text-slate-300 truncate flex-1">{p.a.name}</span>
                      <span className="text-slate-500 text-[10px] shrink-0">vs</span>
                      <span className="text-slate-300 truncate flex-1 text-right">{p.b.name}</span>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Unified bracket picker ────────────────────────────────────────────────────

interface BracketPreviewProps extends BracketTemplateProps {
  formatType: "elimination" | "elimination_repechage" | "round_robin";
}

export function BracketPreview({ formatType, ...props }: BracketPreviewProps) {
  switch (formatType) {
    case "elimination":
      return <SingleEliminationBracket {...props} />;
    case "elimination_repechage":
      return <RepechageBracket {...props} />;
    case "round_robin":
      return <RoundRobinBracket {...props} />;
  }
}

// ─── Demo showcase ────────────────────────────────────────────────────────────

export function BracketTemplateShowcase() {
  const slots8 = makePlaceholderSlots(8);
  const slots16 = makePlaceholderSlots(16);
  const slots32 = makePlaceholderSlots(32);
  const slots5 = makePlaceholderSlots(5);
  const slots16rr = makePlaceholderSlots(16);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 mb-2">
        <Users className="h-5 w-5 text-blue-400" />
        <span className="text-white font-semibold">Bracket Template Gallery</span>
        <Badge className="bg-amber-700/40 text-amber-300 text-xs">Phase 6 Scaffold</Badge>
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Single Elimination — 8 Entrants</div>
        <SingleEliminationBracket categoryName="Senior Male Kumite -75kg" discipline="kumite" entrants={slots8} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Single Elimination — 16 Entrants</div>
        <SingleEliminationBracket categoryName="Junior Female Kata" discipline="kata" entrants={slots16} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Single Elimination — 32 Entrants</div>
        <SingleEliminationBracket categoryName="Open Male Kumite" discipline="kumite" entrants={slots32} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Repechage — 8 Entrants</div>
        <RepechageBracket categoryName="Senior Female Kumite -60kg" discipline="kumite" entrants={slots8} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Repechage — 16 Entrants</div>
        <RepechageBracket categoryName="Junior Male Kata" discipline="kata" entrants={slots16} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Repechage — 32 Entrants</div>
        <RepechageBracket categoryName="Open Female Kumite" discipline="kumite" entrants={slots32} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Round Robin — 5 Entrants</div>
        <RoundRobinBracket categoryName="Cadet Mixed Kumite -52kg" discipline="kumite" entrants={slots5} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Round Robin — 8 Entrants</div>
        <RoundRobinBracket categoryName="Junior Female Kata" discipline="kata" entrants={slots8} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Round Robin — 16 Entrants</div>
        <RoundRobinBracket categoryName="Senior Open Kata" discipline="kata" entrants={slots16rr} />
      </div>

      <div>
        <div className="text-xs text-slate-400 mb-2 uppercase tracking-wide font-medium">Round Robin — 32 Entrants</div>
        <RoundRobinBracket categoryName="Open Male Kata" discipline="kata" entrants={slots32} />
      </div>
    </div>
  );
}
