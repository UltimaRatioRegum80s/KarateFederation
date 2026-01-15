import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Award, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EventCategory, TournamentRegistration } from "@shared/schema";

interface AdminSeedingProps {
  categoryId: string;
  categoryName: string;
  seedCount: number;
  adminToken: string;
}

export function AdminSeeding({ categoryId, categoryName, seedCount, adminToken }: AdminSeedingProps) {
  const [expanded, setExpanded] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: registrations = [], isLoading } = useQuery<TournamentRegistration[]>({
    queryKey: ['/api/categories', categoryId, 'registrations'],
    queryFn: async () => {
      const res = await fetch(`/api/categories/${categoryId}/registrations`);
      if (!res.ok) throw new Error('Failed to fetch registrations');
      return res.json();
    }
  });

  const updateSeedMutation = useMutation({
    mutationFn: async ({ registrationId, seedPosition }: { registrationId: string; seedPosition: number | null }) => {
      const res = await fetch(`/api/admin/registrations/${registrationId}/seed`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': adminToken
        },
        body: JSON.stringify({ seedPosition })
      });
      if (!res.ok) throw new Error('Failed to update seed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/categories', categoryId, 'registrations'] });
      toast({ title: "Seed position updated" });
    },
    onError: () => {
      toast({ title: "Failed to update seed position", variant: "destructive" });
    }
  });

  const seededAthletes = registrations.filter(r => r.seedPosition !== null).sort((a, b) => (a.seedPosition || 0) - (b.seedPosition || 0));
  const unseededAthletes = registrations.filter(r => r.seedPosition === null);

  const assignedSeeds = new Set(seededAthletes.map(r => r.seedPosition));

  return (
    <Card className="border-blue-500/30 bg-slate-800/50">
      <CardHeader className="cursor-pointer py-3" onClick={() => setExpanded(!expanded)}>
        <CardTitle className="flex items-center justify-between text-blue-400 text-sm">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4" />
            Seeding - {categoryName}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{registrations.length} athletes</Badge>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </CardTitle>
      </CardHeader>
      
      {expanded && (
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="text-center py-4 text-slate-400">Loading registrations...</div>
          ) : registrations.length === 0 ? (
            <div className="text-center py-4 text-slate-400">
              No athletes registered for this category yet.
            </div>
          ) : (
            <>
              {seededAthletes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-300">Seeded Athletes</h4>
                  {seededAthletes.map((reg) => (
                    <SeedRow
                      key={reg.id}
                      registration={reg}
                      seedCount={seedCount}
                      assignedSeeds={assignedSeeds}
                      onSeedChange={(seed) => updateSeedMutation.mutate({ registrationId: reg.id, seedPosition: seed })}
                      isLoading={updateSeedMutation.isPending}
                    />
                  ))}
                </div>
              )}

              {unseededAthletes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-300">Unseeded Athletes</h4>
                  {unseededAthletes.map((reg) => (
                    <SeedRow
                      key={reg.id}
                      registration={reg}
                      seedCount={seedCount}
                      assignedSeeds={assignedSeeds}
                      onSeedChange={(seed) => updateSeedMutation.mutate({ registrationId: reg.id, seedPosition: seed })}
                      isLoading={updateSeedMutation.isPending}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
}

interface SeedRowProps {
  registration: TournamentRegistration;
  seedCount: number;
  assignedSeeds: Set<number | null>;
  onSeedChange: (seed: number | null) => void;
  isLoading: boolean;
}

function SeedRow({ registration, seedCount, assignedSeeds, onSeedChange, isLoading }: SeedRowProps) {
  const availableSeeds = Array.from({ length: seedCount }, (_, i) => i + 1).filter(
    seed => !assignedSeeds.has(seed) || seed === registration.seedPosition
  );

  return (
    <div className="flex items-center justify-between p-2 bg-slate-700/30 rounded">
      <div className="flex items-center gap-3">
        {registration.seedPosition !== null && (
          <Badge className="bg-amber-600 text-white w-6 h-6 p-0 flex items-center justify-center rounded-full">
            {registration.seedPosition}
          </Badge>
        )}
        <div>
          <div className="font-medium text-white text-sm">{registration.athleteName}</div>
          <div className="text-xs text-slate-400">
            {registration.athleteClub}
            {registration.nkfAthleteId && ` • ${registration.nkfAthleteId}`}
          </div>
        </div>
      </div>
      <Select
        value={registration.seedPosition?.toString() || "none"}
        onValueChange={(val) => onSeedChange(val === "none" ? null : parseInt(val))}
        disabled={isLoading}
      >
        <SelectTrigger className="w-24 h-8 text-xs bg-slate-800 border-slate-600">
          <SelectValue placeholder="No seed" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">No seed</SelectItem>
          {availableSeeds.map(seed => (
            <SelectItem key={seed} value={seed.toString()}>
              Seed #{seed}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
