import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Users, Award, ChevronDown, ChevronUp, Lock, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EventCategory } from "@shared/schema";
import { TournamentRegistrationForm } from "./tournament-registration-form";
import { AdminRegistrationList } from "./admin-registration-list";
import { TournamentPackShell } from "./tournament-pack-shell";

interface AdminCategoryBuilderProps {
  eventId: string;
  eventTitle: string;
  adminToken: string;
}

const disciplines = [
  { value: "kata", label: "Kata" },
  { value: "kumite", label: "Kumite" },
  { value: "team_kata", label: "Team Kata" },
  { value: "team_kumite", label: "Team Kumite" },
];

const formatTypes = [
  { value: "elimination", label: "Single Elimination" },
  { value: "elimination_repechage", label: "Elimination + Repechage (Two Bronzes)" },
  { value: "round_robin", label: "Round Robin" },
];

const genderOptions = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "mixed", label: "Mixed" },
];

export function AdminCategoryBuilder({ eventId, eventTitle, adminToken }: AdminCategoryBuilderProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<EventCategory | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [isRegisterDialogOpen, setIsRegisterDialogOpen] = useState(false);
  const [isRegistrationListOpen, setIsRegistrationListOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories = [], isLoading } = useQuery<EventCategory[]>({
    queryKey: ['/api/events', eventId, 'categories'],
    queryFn: async () => {
      const res = await fetch(`/api/events/${eventId}/categories`);
      if (!res.ok) throw new Error('Failed to fetch categories');
      return res.json();
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<EventCategory>) => {
      const res = await fetch(`/api/admin/events/${eventId}/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': adminToken
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to create category');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', eventId, 'categories'] });
      setIsAddDialogOpen(false);
      toast({ title: "Category created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create category", variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<EventCategory> }) => {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': adminToken
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('Failed to update category');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', eventId, 'categories'] });
      setEditingCategory(null);
      toast({ title: "Category updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update category", variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Password': adminToken }
      });
      if (!res.ok) throw new Error('Failed to delete category');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events', eventId, 'categories'] });
      toast({ title: "Category deleted" });
    },
    onError: () => {
      toast({ title: "Failed to delete category", variant: "destructive" });
    }
  });

  return (
    <Card className="border-amber-500/30 bg-slate-800/50">
      <CardHeader className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <CardTitle className="flex items-center justify-between text-amber-400">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Category Builder - {eventTitle}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{categories.length} categories</Badge>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </CardTitle>
      </CardHeader>
      
      {expanded && (
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div className="flex gap-2">
              {/* Register Athlete Dialog */}
              <Dialog open={isRegisterDialogOpen} onOpenChange={setIsRegisterDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <UserPlus className="h-4 w-4 mr-1" /> Register Athlete
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg bg-slate-900 text-white max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-amber-400">Register Athlete — {eventTitle}</DialogTitle>
                    <DialogDescription className="text-slate-400">Search for an athlete or enter details manually</DialogDescription>
                  </DialogHeader>
                  <TournamentRegistrationForm
                    eventId={eventId}
                    eventTitle={eventTitle}
                    registeredByType="style_admin"
                    registeredBy="Admin"
                    adminToken={adminToken}
                    onSuccess={() => setIsRegisterDialogOpen(false)}
                    onCancel={() => setIsRegisterDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>

              {/* Registration List Dialog */}
              <Dialog open={isRegistrationListOpen} onOpenChange={setIsRegistrationListOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                    <Users className="h-4 w-4 mr-1" /> Registrations
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl bg-slate-900 text-white max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-amber-400">Registrations — {eventTitle}</DialogTitle>
                    <DialogDescription className="text-slate-400">All registered athletes with compliance status and fees</DialogDescription>
                  </DialogHeader>
                  <AdminRegistrationList eventId={eventId} adminToken={adminToken} />
                </DialogContent>
              </Dialog>
            </div>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-1" /> Add Category
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg bg-slate-900 text-white">
                <DialogHeader>
                  <DialogTitle>Add New Category</DialogTitle>
                </DialogHeader>
                <CategoryForm
                  onSubmit={(data) => createMutation.mutate(data)}
                  onCancel={() => setIsAddDialogOpen(false)}
                  isLoading={createMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="text-center py-4 text-slate-400">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              No categories yet. Add your first category to start building the event structure.
            </div>
          ) : (
            <div className="space-y-2">
              {categories.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)).map((category) => (
                <div key={category.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div>
                      <div className="font-medium text-white">{category.name}</div>
                      <div className="text-sm text-slate-400 flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{category.discipline}</Badge>
                        {category.gender && <Badge variant="outline" className="text-xs">{category.gender}</Badge>}
                        {category.minAge && category.maxAge && (
                          <span>Ages {category.minAge}-{category.maxAge}</span>
                        )}
                        <span className="text-xs flex items-center gap-1">
                          {formatTypes.find(f => f.value === category.formatType)?.label || category.formatType}
                          {category.isFormatLocked && <Lock className="h-3 w-3 text-amber-400" />}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {category.entryFee && (
                      <Badge variant="outline" className="text-xs text-green-400 border-green-600">
                        NAD {parseFloat(String(category.entryFee)).toFixed(2)}
                      </Badge>
                    )}
                    <Badge variant={category.currentEntries === category.maxEntries && category.maxEntries !== null ? "destructive" : "secondary"}>
                      <Users className="h-3 w-3 mr-1" />
                      {category.currentEntries || 0}/{category.maxEntries || '∞'}
                    </Badge>
                    {category.maxEntries !== null && category.currentEntries !== null && category.currentEntries >= (category.maxEntries ?? Infinity) && (
                      <Badge className="bg-red-700 text-white text-xs">FULL</Badge>
                    )}
                    <Dialog open={editingCategory?.id === category.id} onOpenChange={(open) => !open && setEditingCategory(null)}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => setEditingCategory(category)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg bg-slate-900 text-white">
                        <DialogHeader>
                          <DialogTitle>Edit Category</DialogTitle>
                        </DialogHeader>
                        <CategoryForm
                          initialData={category}
                          onSubmit={(data) => updateMutation.mutate({ id: category.id, data })}
                          onCancel={() => setEditingCategory(null)}
                          isLoading={updateMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-400 hover:text-red-300"
                      onClick={() => {
                        if (confirm('Delete this category?')) {
                          deleteMutation.mutate(category.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tournament Pack Shell — Phase 8 scaffold, additive only */}
          <div className="border-t border-slate-700 pt-4 mt-2">
            <TournamentPackShell
              eventId={eventId}
              eventTitle={eventTitle}
              categoryCount={categories.length}
              isAdminMode
            />
          </div>
        </CardContent>
      )}
    </Card>
  );
}

interface CategoryFormProps {
  initialData?: Partial<EventCategory>;
  onSubmit: (data: Partial<EventCategory>) => void;
  onCancel: () => void;
  isLoading: boolean;
}

function CategoryForm({ initialData, onSubmit, onCancel, isLoading }: CategoryFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [discipline, setDiscipline] = useState(initialData?.discipline || 'kumite');
  const [formatType, setFormatType] = useState(initialData?.formatType || 'elimination');
  const [isFormatLocked, setIsFormatLocked] = useState(initialData?.isFormatLocked || false);
  const [minAge, setMinAge] = useState(initialData?.minAge?.toString() || '');
  const [maxAge, setMaxAge] = useState(initialData?.maxAge?.toString() || '');
  const [gender, setGender] = useState(initialData?.gender || '');
  const [maxEntries, setMaxEntries] = useState(initialData?.maxEntries?.toString() || '');
  const [seedingEnabled, setSeedingEnabled] = useState(initialData?.seedingEnabled || false);
  const [seedCount, setSeedCount] = useState(initialData?.seedCount?.toString() || '4');
  const [twoBronzes, setTwoBronzes] = useState(initialData?.twoBronzes !== false);
  const [displayOrder, setDisplayOrder] = useState(initialData?.displayOrder?.toString() || '0');
  const [entryFee, setEntryFee] = useState(initialData?.entryFee?.toString() || '');

  const handleMaxEntriesChange = (value: string) => {
    setMaxEntries(value);
    const num = parseInt(value);
    if (num && !isFormatLocked) {
      if (num <= 5) {
        setFormatType('round_robin');
      } else if (num >= 8) {
        setFormatType('elimination_repechage');
      } else {
        setFormatType('elimination');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      discipline,
      formatType,
      isFormatLocked,
      minAge: minAge ? parseInt(minAge) : null,
      maxAge: maxAge ? parseInt(maxAge) : null,
      gender: gender || null,
      maxEntries: maxEntries ? parseInt(maxEntries) : null,
      seedingEnabled,
      seedCount: parseInt(seedCount) || 4,
      twoBronzes,
      displayOrder: parseInt(displayOrder) || 0,
      entryFee: entryFee ? entryFee : null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Label htmlFor="name">Category Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Senior Male Kumite -75kg"
            required
            className="bg-slate-800 border-slate-600"
          />
        </div>

        <div>
          <Label htmlFor="discipline">Discipline</Label>
          <Select value={discipline} onValueChange={setDiscipline}>
            <SelectTrigger className="bg-slate-800 border-slate-600">
              <SelectValue placeholder="Select discipline" />
            </SelectTrigger>
            <SelectContent>
              {disciplines.map(d => (
                <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="gender">Gender</Label>
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger className="bg-slate-800 border-slate-600">
              <SelectValue placeholder="Any gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Any</SelectItem>
              {genderOptions.map(g => (
                <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="minAge">Min Age</Label>
          <Input
            id="minAge"
            type="number"
            value={minAge}
            onChange={(e) => setMinAge(e.target.value)}
            placeholder="e.g., 18"
            min="0"
            className="bg-slate-800 border-slate-600"
          />
        </div>

        <div>
          <Label htmlFor="maxAge">Max Age</Label>
          <Input
            id="maxAge"
            type="number"
            value={maxAge}
            onChange={(e) => setMaxAge(e.target.value)}
            placeholder="e.g., 35"
            min="0"
            className="bg-slate-800 border-slate-600"
          />
        </div>

        <div>
          <Label htmlFor="maxEntries">Max Entries</Label>
          <Input
            id="maxEntries"
            type="number"
            value={maxEntries}
            onChange={(e) => handleMaxEntriesChange(e.target.value)}
            placeholder="No limit"
            min="2"
            className="bg-slate-800 border-slate-600"
          />
          <p className="text-xs text-slate-500 mt-1">
            ≤5 → Round Robin, ≥8 → Repechage
          </p>
        </div>

        <div>
          <Label htmlFor="formatType">Format</Label>
          <Select value={formatType} onValueChange={setFormatType}>
            <SelectTrigger className="bg-slate-800 border-slate-600">
              <SelectValue placeholder="Select format" />
            </SelectTrigger>
            <SelectContent>
              {formatTypes.map(f => (
                <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 mt-2">
            <Switch 
              id="isFormatLocked" 
              checked={isFormatLocked} 
              onCheckedChange={setIsFormatLocked}
              className="data-[state=checked]:bg-amber-600"
            />
            <Label htmlFor="isFormatLocked" className="text-xs text-amber-400">
              Lock format (override auto-select)
            </Label>
          </div>
        </div>

        <div>
          <Label htmlFor="displayOrder">Display Order</Label>
          <Input
            id="displayOrder"
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            min="0"
            className="bg-slate-800 border-slate-600"
          />
        </div>

        <div>
          <Label htmlFor="seedCount">Seed Count</Label>
          <Input
            id="seedCount"
            type="number"
            value={seedCount}
            onChange={(e) => setSeedCount(e.target.value)}
            min="1"
            max="8"
            className="bg-slate-800 border-slate-600"
          />
        </div>

        <div>
          <Label htmlFor="entryFee">Entry Fee (NAD)</Label>
          <Input
            id="entryFee"
            type="number"
            step="0.01"
            min="0"
            value={entryFee}
            onChange={(e) => setEntryFee(e.target.value)}
            placeholder="e.g. 80"
            className="bg-slate-800 border-slate-600"
          />
          <p className="text-xs text-slate-500 mt-1">Per-division entry fee (added to event base + admin fee)</p>
        </div>

        <div className="col-span-2 flex items-center gap-6 pt-2">
          <div className="flex items-center gap-2">
            <Switch id="seedingEnabled" checked={seedingEnabled} onCheckedChange={setSeedingEnabled} />
            <Label htmlFor="seedingEnabled">Enable Seeding</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="twoBronzes" checked={twoBronzes} onCheckedChange={setTwoBronzes} />
            <Label htmlFor="twoBronzes">Two Bronzes</Label>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isLoading || !name}>
          {isLoading ? 'Saving...' : (initialData?.id ? 'Update' : 'Create')}
        </Button>
      </div>
    </form>
  );
}
