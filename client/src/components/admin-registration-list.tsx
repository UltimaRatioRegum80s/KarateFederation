import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, CheckCircle2, XCircle, Clock, Receipt, User, Users, ShieldAlert } from "lucide-react";
import type { TournamentRegistration, EventCategory } from "@shared/schema";

interface AdminRegistrationListProps {
  eventId: string;
  adminToken: string;
}

function IndemnityBadge({ status }: { status: string }) {
  switch (status) {
    case "received":
      return (
        <Badge className="bg-green-700/30 text-green-400 border-green-700 text-xs">
          <CheckCircle2 className="h-3 w-3 mr-1" /> Indemnity OK
        </Badge>
      );
    case "rejected":
      return (
        <Badge className="bg-red-700/30 text-red-400 border-red-700 text-xs">
          <XCircle className="h-3 w-3 mr-1" /> Rejected
        </Badge>
      );
    default:
      return (
        <Badge className="bg-amber-700/30 text-amber-400 border-amber-700 text-xs">
          <Clock className="h-3 w-3 mr-1" /> Indemnity Pending
        </Badge>
      );
  }
}

function MembershipBadge({ status }: { status: string }) {
  if (status === "current") {
    return null;
  }
  if (status === "membership_pending") {
    return (
      <Badge className="bg-orange-700/30 text-orange-400 border-orange-700 text-xs">
        <ShieldAlert className="h-3 w-3 mr-1" /> Membership Pending
      </Badge>
    );
  }
  return (
    <Badge className="bg-slate-700/40 text-slate-400 border-slate-600 text-xs">
      Membership Unknown
    </Badge>
  );
}

function FeeSummaryTooltip({ reg }: { reg: TournamentRegistration }) {
  const baseFee = reg.baseFee ? parseFloat(String(reg.baseFee)) : 0;
  const adminFee = reg.adminFee ? parseFloat(String(reg.adminFee)) : 0;
  const divisionFee = reg.divisionFee ? parseFloat(String(reg.divisionFee)) : 0;
  const lateFee = reg.lateFeeAmount ? parseFloat(String(reg.lateFeeAmount)) : 0;
  const total = reg.totalFee ? parseFloat(String(reg.totalFee)) : 0;

  if (total === 0) {
    return <span className="text-slate-500 text-xs">No fee</span>;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="text-white text-sm font-medium cursor-help flex items-center gap-1">
            <Receipt className="h-3 w-3 text-slate-400" />
            NAD {total.toFixed(2)}
          </span>
        </TooltipTrigger>
        <TooltipContent className="bg-slate-800 border-slate-600 text-white text-xs space-y-1 p-2">
          {baseFee > 0 && <div className="flex justify-between gap-4"><span>Base fee</span><span>NAD {baseFee.toFixed(2)}</span></div>}
          {adminFee > 0 && <div className="flex justify-between gap-4"><span>Admin fee</span><span>NAD {adminFee.toFixed(2)}</span></div>}
          {divisionFee > 0 && <div className="flex justify-between gap-4"><span>Division fee</span><span>NAD {divisionFee.toFixed(2)}</span></div>}
          {lateFee > 0 && <div className="flex justify-between gap-4 text-amber-400"><span>Late fee</span><span>NAD {lateFee.toFixed(2)}</span></div>}
          <div className="border-t border-slate-600 pt-1 flex justify-between gap-4 font-semibold">
            <span>Total</span><span>NAD {total.toFixed(2)}</span>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function AdminRegistrationList({ eventId, adminToken }: AdminRegistrationListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filterCategory, setFilterCategory] = useState<string>("all");

  const { data: registrations = [], isLoading } = useQuery<TournamentRegistration[]>({
    queryKey: ["/api/events", eventId, "registrations"],
    queryFn: async () => {
      const res = await fetch(`/api/events/${eventId}/registrations`, {
        headers: { "X-Admin-Password": adminToken },
      });
      if (!res.ok) throw new Error("Failed to fetch registrations");
      return res.json();
    },
  });

  const { data: categories = [] } = useQuery<EventCategory[]>({
    queryKey: ["/api/events", eventId, "categories"],
    queryFn: async () => {
      const res = await fetch(`/api/events/${eventId}/categories`);
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
  });

  const indemnityMutation = useMutation({
    mutationFn: async ({ id, indemnityStatus }: { id: string; indemnityStatus: string }) => {
      const res = await fetch(`/api/admin/registrations/${id}/indemnity`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-Admin-Password": adminToken },
        body: JSON.stringify({ indemnityStatus }),
      });
      if (!res.ok) throw new Error("Failed to update indemnity status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "registrations"] });
      toast({ title: "Indemnity status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update indemnity status", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/registrations/${id}`, {
        method: "DELETE",
        headers: { "X-Admin-Password": adminToken },
      });
      if (!res.ok) throw new Error("Failed to delete registration");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "registrations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "categories"] });
      toast({ title: "Registration deleted" });
    },
    onError: () => {
      toast({ title: "Failed to delete registration", variant: "destructive" });
    },
  });

  const categoryMap = Object.fromEntries(categories.map(c => [c.id, c]));

  const filtered = filterCategory === "all"
    ? registrations
    : registrations.filter(r => r.categoryId === filterCategory);

  if (isLoading) {
    return <div className="text-center py-8 text-slate-400">Loading registrations…</div>;
  }

  if (registrations.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 flex flex-col items-center gap-3">
        <Users className="h-10 w-10 opacity-40" />
        <p>No registrations yet for this event.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter + Summary */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <User className="h-4 w-4" />
          <span>{registrations.length} registrations</span>
          {registrations.filter(r => r.indemnityStatus !== "received").length > 0 && (
            <span className="text-amber-400 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {registrations.filter(r => r.indemnityStatus !== "received").length} indemnity pending
            </span>
          )}
          {registrations.filter(r => r.membershipStatus === "membership_pending").length > 0 && (
            <span className="text-orange-400 flex items-center gap-1">
              <ShieldAlert className="h-3 w-3" />
              {registrations.filter(r => r.membershipStatus === "membership_pending").length} membership pending
            </span>
          )}
        </div>

        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-48 bg-slate-800 border-slate-600 text-sm">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-600">
            <SelectItem value="all">All categories</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Registration rows */}
      <div className="space-y-2">
        {filtered.map(reg => {
          const cat = categoryMap[reg.categoryId];
          return (
            <div key={reg.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 space-y-2">
              {/* Row 1: Athlete info */}
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <div className="font-medium text-white text-sm">{reg.athleteName}</div>
                  <div className="text-xs text-slate-400 flex items-center gap-2 flex-wrap mt-0.5">
                    {reg.nkfAthleteId && <span className="font-mono">{reg.nkfAthleteId}</span>}
                    {cat && <Badge variant="outline" className="text-xs py-0">{cat.name}</Badge>}
                    <span>{reg.athleteClub}</span>
                    {reg.ageOnEventDate && <span>Age {reg.ageOnEventDate}</span>}
                    {reg.isWalkIn && <Badge variant="outline" className="text-xs py-0 border-slate-500 text-slate-500">Walk-in</Badge>}
                  </div>
                </div>
                <FeeSummaryTooltip reg={reg} />
              </div>

              {/* Row 2: Compliance badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <IndemnityBadge status={reg.indemnityStatus || "pending"} />
                <MembershipBadge status={reg.membershipStatus || "unknown"} />
                {reg.guardianName && (
                  <Badge variant="outline" className="text-xs text-slate-400 border-slate-600 py-0">
                    Guardian: {reg.guardianName}
                  </Badge>
                )}
                {reg.lateFeeApplied && (
                  <Badge className="bg-amber-700/20 text-amber-400 border-amber-700 text-xs py-0">Late fee</Badge>
                )}
              </div>

              {/* Row 3: Actions */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs text-slate-500 mr-auto">
                  Indemnity:
                </span>
                <Select
                  value={reg.indemnityStatus || "pending"}
                  onValueChange={(val) => indemnityMutation.mutate({ id: reg.id, indemnityStatus: val })}
                >
                  <SelectTrigger className="h-7 w-32 text-xs bg-slate-700 border-slate-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-600 text-xs">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="received">Received</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-red-400 hover:text-red-300 text-xs px-2"
                  onClick={() => {
                    if (confirm(`Delete registration for ${reg.athleteName}?`)) {
                      deleteMutation.mutate(reg.id);
                    }
                  }}
                >
                  Remove
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
