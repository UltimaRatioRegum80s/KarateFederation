import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { AthleteLookup } from "./athlete-lookup";
import type { Athlete, EventCategory } from "@shared/schema";
import { Users, AlertCircle, ShieldCheck, Receipt, User, Upload } from "lucide-react";

interface FeeInfo {
  baseFee: number;
  adminFee: number;
  lateFeeAmount: number;
  lateFeeApplicable: boolean;
}

interface EligibleCategory extends EventCategory {
  isFull: boolean;
}

interface TournamentRegistrationFormProps {
  eventId: string;
  eventTitle: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  registeredByType?: "athlete" | "style_admin";
  registeredBy?: string;
  adminToken?: string;
}

export function TournamentRegistrationForm({
  eventId,
  eventTitle,
  onSuccess,
  onCancel,
  registeredByType = "athlete",
  registeredBy,
  adminToken,
}: TournamentRegistrationFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null);
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<EligibleCategory | null>(null);

  const [manualFirstName, setManualFirstName] = useState("");
  const [manualLastName, setManualLastName] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualDob, setManualDob] = useState("");
  const [manualGender, setManualGender] = useState("male");
  const [manualClub, setManualClub] = useState("");
  const [isWalkIn, setIsWalkIn] = useState(false);

  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [notes, setNotes] = useState("");

  const [indemnityFile, setIndemnityFile] = useState<File | null>(null);
  const [feeInfo, setFeeInfo] = useState<FeeInfo | null>(null);
  const [eligibleCategories, setEligibleCategories] = useState<EligibleCategory[]>([]);
  const [ageOnEventDate, setAgeOnEventDate] = useState<number | null>(null);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  const athleteDob = selectedAthlete?.dateOfBirth || (isManualEntry ? manualDob : "");

  useEffect(() => {
    if (!athleteDob) {
      setEligibleCategories([]);
      setFeeInfo(null);
      setAgeOnEventDate(null);
      return;
    }
    const gender = selectedAthlete?.gender || (isManualEntry ? manualGender : "");
    setIsLoadingCategories(true);
    fetch(`/api/events/${eventId}/eligible-categories?dob=${encodeURIComponent(athleteDob)}&gender=${encodeURIComponent(gender)}`)
      .then(r => r.json())
      .then(data => {
        setEligibleCategories(data.eligibleCategories || []);
        setFeeInfo(data.feeInfo || null);
        setAgeOnEventDate(data.age ?? null);
      })
      .catch(() => {
        setEligibleCategories([]);
      })
      .finally(() => setIsLoadingCategories(false));
  }, [athleteDob, selectedAthlete?.gender, manualGender, eventId, isManualEntry]);

  const isMinor = ageOnEventDate !== null && ageOnEventDate < 18;

  const divisionFee = selectedCategory?.entryFee ? parseFloat(String(selectedCategory.entryFee)) : 0;
  const baseFee = feeInfo?.baseFee ?? 0;
  const adminFee = feeInfo?.adminFee ?? 0;
  const lateFee = feeInfo?.lateFeeApplicable ? (feeInfo.lateFeeAmount ?? 0) : 0;
  const totalFee = baseFee + adminFee + divisionFee + lateFee;

  const registerMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCategory) throw new Error("Please select a category");
      const athleteName = selectedAthlete
        ? `${selectedAthlete.firstName} ${selectedAthlete.lastName}`
        : isWalkIn
        ? `${manualFirstName} ${manualLastName}`
        : `${manualFirstName} ${manualLastName}`;
      const athleteClub = selectedAthlete?.club || manualClub || "";

      const body: Record<string, unknown> = {
        categoryId: selectedCategory.id,
        athleteId: selectedAthlete?.id || null,
        nkfAthleteId: selectedAthlete?.nkfAthleteId || null,
        athleteName,
        athleteClub,
        athleteStyleName: selectedAthlete?.styleName || null,
        ageOnEventDate,
        registeredBy: registeredBy || athleteName,
        registeredByType,
        notes: notes || null,
        isWalkIn,
        guardianName: isMinor && !isWalkIn ? guardianName : null,
        guardianPhone: isMinor && !isWalkIn ? guardianPhone : null,
        indemnityDocumentUrl: null,
      };

      if (!selectedAthlete && !isWalkIn && (isManualEntry || manualFirstName)) {
        body.manualEntry = {
          firstName: manualFirstName,
          lastName: manualLastName,
          email: manualEmail,
          phone: manualPhone,
          dateOfBirth: manualDob,
          gender: manualGender,
          club: manualClub,
        };
      }

      const res = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Registration failed");
      }
      return res.json();
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events", eventId, "registrations"] });
      const lateMsg = data.lateFeeApplied ? " (late fee applied)" : "";
      // If an indemnity file was selected, upload it now that we have the registration ID
      const registrationId = data.registration?.id;
      if (indemnityFile && registrationId) {
        try {
          const formData = new FormData();
          formData.append("indemnityDocument", indemnityFile);
          const uploadHeaders: Record<string, string> = {};
          if (adminToken) uploadHeaders["X-Admin-Password"] = adminToken;
          await fetch(`/api/registrations/${registrationId}/indemnity-upload`, {
            method: "POST",
            headers: uploadHeaders,
            body: formData,
          });
        } catch {
          // Non-fatal; indemnity can be confirmed by admin later
        }
      }
      toast({
        title: "Registration successful",
        description: `Athlete registered for ${selectedCategory?.name}${lateMsg}. NKF ID: ${data.nkfAthleteId || "assigned"}`,
      });
      onSuccess?.();
    },
    onError: (err: Error) => {
      toast({ title: "Registration failed", description: err.message, variant: "destructive" });
    },
  });

  const canSubmit =
    selectedCategory &&
    !selectedCategory.isFull &&
    ageOnEventDate !== null &&
    (selectedAthlete || isWalkIn || (isManualEntry && manualFirstName && manualDob)) &&
    (!isMinor || isWalkIn || (guardianName && guardianPhone));

  return (
    <div className="space-y-5">
      {/* Step 1: Athlete Selection */}
      <div>
        <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
          <User className="h-4 w-4 text-amber-400" />
          1. Athlete
        </h3>
        {!isManualEntry && !isWalkIn ? (
          <AthleteLookup
            selectedAthlete={selectedAthlete}
            onSelect={(a) => {
              setSelectedAthlete(a);
              setIsManualEntry(false);
            }}
            onManualEntry={() => {
              setSelectedAthlete(null);
              setIsManualEntry(true);
            }}
          />
        ) : null}

        {isManualEntry && !selectedAthlete && (
          <div className="space-y-3 p-3 border border-slate-600 rounded-lg bg-slate-800/50">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-300">Manual Entry</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => { setIsManualEntry(false); setIsWalkIn(false); }}
                className="text-xs text-slate-400"
              >
                ← Back to search
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">First Name *</Label>
                <Input value={manualFirstName} onChange={e => setManualFirstName(e.target.value)} className="bg-slate-700 border-slate-600 text-sm" placeholder="First name" />
              </div>
              <div>
                <Label className="text-xs">Last Name *</Label>
                <Input value={manualLastName} onChange={e => setManualLastName(e.target.value)} className="bg-slate-700 border-slate-600 text-sm" placeholder="Last name" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Date of Birth *</Label>
                <Input type="date" value={manualDob} onChange={e => setManualDob(e.target.value)} className="bg-slate-700 border-slate-600 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Gender</Label>
                <select
                  value={manualGender}
                  onChange={e => setManualGender(e.target.value)}
                  className="w-full h-9 rounded-md border border-slate-600 bg-slate-700 text-white text-sm px-2"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Email</Label>
                <Input type="email" value={manualEmail} onChange={e => setManualEmail(e.target.value)} className="bg-slate-700 border-slate-600 text-sm" />
              </div>
              <div>
                <Label className="text-xs">Phone</Label>
                <Input value={manualPhone} onChange={e => setManualPhone(e.target.value)} className="bg-slate-700 border-slate-600 text-sm" />
              </div>
            </div>
            <div>
              <Label className="text-xs">Club / Dojo</Label>
              <Input value={manualClub} onChange={e => setManualClub(e.target.value)} className="bg-slate-700 border-slate-600 text-sm" placeholder="Club name" />
            </div>
            <div className="flex items-center gap-2 mt-1">
              <input type="checkbox" id="isWalkIn" checked={isWalkIn} onChange={e => setIsWalkIn(e.target.checked)} />
              <Label htmlFor="isWalkIn" className="text-xs text-slate-400">Walk-in guest (no NKF record created)</Label>
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Category Selection */}
      {(selectedAthlete || isManualEntry || isWalkIn) && (
        <div>
          <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-400" />
            2. Category
          </h3>
          {isLoadingCategories ? (
            <div className="text-sm text-slate-400">Checking eligible categories…</div>
          ) : eligibleCategories.length === 0 ? (
            <div className="text-sm text-amber-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              No eligible categories found for this athlete.
            </div>
          ) : (
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {eligibleCategories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  disabled={cat.isFull}
                  onClick={() => !cat.isFull && setSelectedCategory(cat)}
                  className={`w-full text-left p-2 rounded border text-sm transition-colors ${
                    selectedCategory?.id === cat.id
                      ? "border-amber-500 bg-amber-900/20 text-white"
                      : cat.isFull
                      ? "border-red-800/50 bg-red-900/10 text-red-400 cursor-not-allowed opacity-60"
                      : "border-slate-600 bg-slate-800/50 text-slate-300 hover:border-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{cat.name}</span>
                    <div className="flex items-center gap-1">
                      {cat.isFull && <Badge className="bg-red-700 text-white text-xs py-0">FULL</Badge>}
                      {cat.entryFee && !cat.isFull && (
                        <Badge variant="outline" className="text-xs text-green-400 border-green-700 py-0">
                          NAD {parseFloat(String(cat.entryFee)).toFixed(2)}
                        </Badge>
                      )}
                      <span className="text-xs text-slate-500">
                        {cat.currentEntries || 0}/{cat.maxEntries || "∞"}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {cat.discipline} • {cat.gender || "Mixed"} • Ages {cat.minAge || "any"}–{cat.maxAge || "any"}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Guardian fields (minors) */}
      {isMinor && !isWalkIn && (
        <div>
          <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            3. Guardian Details
            <Badge className="bg-amber-600/20 text-amber-400 border-amber-700 text-xs">Required (athlete under 18)</Badge>
          </h3>
          <div className="grid grid-cols-2 gap-3 p-3 border border-amber-700/30 rounded-lg bg-amber-900/10">
            <div>
              <Label className="text-xs text-amber-300">Guardian Full Name *</Label>
              <Input
                value={guardianName}
                onChange={e => setGuardianName(e.target.value)}
                placeholder="Parent / Guardian name"
                className="bg-slate-800 border-slate-600 text-sm mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-amber-300">Guardian Phone *</Label>
              <Input
                value={guardianPhone}
                onChange={e => setGuardianPhone(e.target.value)}
                placeholder="+264 xx xxx xxxx"
                className="bg-slate-800 border-slate-600 text-sm mt-1"
              />
            </div>
          </div>
        </div>
      )}

      {/* Indemnity Form */}
      <div>
        <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
          <Upload className="h-4 w-4 text-amber-400" />
          {isMinor && !isWalkIn ? "4." : "3."} Indemnity Document
          <Badge className="bg-slate-700 text-slate-300 text-xs">Optional</Badge>
        </h3>
        <div className="p-3 border border-slate-600 rounded-lg bg-slate-800/30 space-y-2">
          {adminToken ? (
            <>
              <p className="text-xs text-slate-400">
                Upload a signed NKF Indemnity Form (PDF or image). If not uploaded now, status will be{" "}
                <span className="text-amber-400">Pending</span> and can be updated later.
              </p>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={e => setIndemnityFile(e.target.files?.[0] || null)}
                className="text-xs text-slate-300 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-slate-700 file:text-slate-300 hover:file:bg-slate-600"
              />
              {indemnityFile && (
                <p className="text-xs text-green-400">Ready to upload: {indemnityFile.name}</p>
              )}
            </>
          ) : (
            <p className="text-xs text-slate-400">
              A signed NKF Indemnity Form must be submitted to your club administrator before the event.
              Your indemnity status will be <span className="text-amber-400 font-medium">Pending</span> until confirmed.
            </p>
          )}
          <p className="text-xs text-slate-500">
            <a href="/indemnity-form-template.pdf" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
              Download NKF Indemnity Form template (PDF)
            </a>
            {" · "}
            <a href="mailto:info@nkf.na" className="text-blue-400 hover:underline">
              Contact info@nkf.na
            </a>
          </p>
        </div>
      </div>

      {/* Fee Summary */}
      {selectedCategory && feeInfo && (baseFee + adminFee + divisionFee + lateFee) > 0 && (
        <div>
          <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
            <Receipt className="h-4 w-4 text-amber-400" />
            Fee Summary
          </h3>
          <Card className="bg-slate-800/50 border-slate-600">
            <CardContent className="p-3 space-y-1.5 text-sm">
              {baseFee > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Base entry fee</span>
                  <span>NAD {baseFee.toFixed(2)}</span>
                </div>
              )}
              {adminFee > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Admin / processing fee</span>
                  <span>NAD {adminFee.toFixed(2)}</span>
                </div>
              )}
              {divisionFee > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Division entry fee ({selectedCategory.name})</span>
                  <span>NAD {divisionFee.toFixed(2)}</span>
                </div>
              )}
              {lateFee > 0 && (
                <div className="flex justify-between text-amber-400">
                  <span>Late entry surcharge</span>
                  <span>NAD {lateFee.toFixed(2)}</span>
                </div>
              )}
              <Separator className="bg-slate-600" />
              <div className="flex justify-between font-semibold text-white">
                <span>Total (cash on day)</span>
                <span>NAD {totalFee.toFixed(2)}</span>
              </div>
              <p className="text-xs text-slate-500 pt-1">Fees are for manual collection — no online payment required.</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notes */}
      <div>
        <Label className="text-xs text-slate-400">Notes (optional)</Label>
        <Input
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Any additional notes..."
          className="bg-slate-800 border-slate-600 text-sm mt-1"
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} size="sm">
            Cancel
          </Button>
        )}
        <Button
          type="button"
          disabled={!canSubmit || registerMutation.isPending}
          onClick={() => registerMutation.mutate()}
          className="bg-amber-600 hover:bg-amber-700"
          size="sm"
        >
          {registerMutation.isPending ? "Registering…" : "Register Athlete"}
        </Button>
      </div>
    </div>
  );
}
