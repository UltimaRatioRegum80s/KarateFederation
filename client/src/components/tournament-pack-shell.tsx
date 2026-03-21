/**
 * Tournament Pack Export Shell — Phase 5 Scaffolding
 *
 * Admin-facing UI stub that lists the expected contents of a tournament pack.
 * No file generation logic yet — placeholder download buttons only.
 * Phase 8 will wire real export actions behind each item.
 *
 * Intentionally does NOT change any existing admin UX or API surface.
 * This is a standalone component; wire it into admin-events.tsx in Phase 8.
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Download,
  FileText,
  Users,
  Grid3X3,
  ClipboardList,
  CheckCircle,
  Clock,
  Package,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PackItem {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  status: "ready" | "pending" | "coming_soon";
  fileType: string;
  perCategory?: boolean;
}

interface TournamentPackShellProps {
  eventId: string;
  eventTitle: string;
  categoryCount?: number;
  isAdminMode?: boolean;
}

// ─── Pack contents manifest ────────────────────────────────────────────────

const PACK_ITEMS: PackItem[] = [
  {
    id: "entry-summary",
    label: "Entry Summary by Style",
    description: "Complete list of all registered athletes, grouped by style organisation, with compliance status and fee breakdown.",
    icon: ClipboardList,
    status: "coming_soon",
    fileType: "PDF",
    perCategory: false,
  },
  {
    id: "drawsheets",
    label: "Per-Category Drawsheets",
    description: "One drawsheet per category: bracket diagram with seeded athlete placement, BYE slots, and round labels.",
    icon: Grid3X3,
    status: "coming_soon",
    fileType: "PDF",
    perCategory: true,
  },
  {
    id: "referee-sheets",
    label: "Referee Match Sheets",
    description: "Printable score sheets for referees — one per match. Includes event header, category, match number, and blank result rows.",
    icon: FileText,
    status: "coming_soon",
    fileType: "PDF",
    perCategory: true,
  },
  {
    id: "category-list",
    label: "Category & Entrant List",
    description: "Tabulated list of all categories with format type, entrant count, seed positions, and entry fees.",
    icon: Users,
    status: "coming_soon",
    fileType: "PDF",
    perCategory: false,
  },
  {
    id: "tournament-checklist",
    label: "Tournament Operations Checklist",
    description: "Pre-event checklist for NKF staff: categories locked, indemnities received, draw completed, referees assigned.",
    icon: CheckCircle,
    status: "coming_soon",
    fileType: "PDF",
    perCategory: false,
  },
];

// ─── Status badge helper ───────────────────────────────────────────────────

function StatusBadge({ status }: { status: PackItem["status"] }) {
  if (status === "ready") {
    return <Badge className="bg-green-700/30 text-green-300 border-green-700 text-xs">Ready</Badge>;
  }
  if (status === "pending") {
    return (
      <Badge className="bg-amber-700/30 text-amber-300 border-amber-700 text-xs flex items-center gap-1">
        <Clock className="h-2.5 w-2.5" /> Generating
      </Badge>
    );
  }
  return (
    <Badge className="bg-slate-700/50 text-slate-400 border-slate-600 text-xs">Coming in Phase 8</Badge>
  );
}

// ─── Single pack item row ──────────────────────────────────────────────────

function PackItemRow({ item, categoryCount }: { item: PackItem; categoryCount: number }) {
  const Icon = item.icon;
  const isDisabled = item.status === "coming_soon";

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
      <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-slate-700 flex items-center justify-center">
        <Icon className="h-4 w-4 text-amber-400" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-white text-sm font-medium">{item.label}</span>
          <StatusBadge status={item.status} />
          {item.perCategory && categoryCount > 0 && (
            <Badge variant="outline" className="text-[10px] text-slate-400 border-slate-600">
              × {categoryCount} categories
            </Badge>
          )}
        </div>
        <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{item.description}</p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <Badge variant="outline" className="text-[10px] text-slate-500 border-slate-700">
          {item.fileType}
        </Badge>
        <Button
          size="sm"
          variant="outline"
          disabled={isDisabled}
          className="h-7 px-2 text-xs border-slate-600 text-slate-300 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
          title={isDisabled ? "Available in Phase 8" : `Download ${item.label}`}
        >
          <Download className="h-3 w-3 mr-1" />
          {item.fileType}
        </Button>
      </div>
    </div>
  );
}

// ─── Checklist view ────────────────────────────────────────────────────────

const CHECKLIST_ITEMS = [
  { id: "c1", label: "All categories created and configured", done: false },
  { id: "c2", label: "Format types confirmed and locked", done: false },
  { id: "c3", label: "Registration deadline passed", done: false },
  { id: "c4", label: "All indemnity forms received", done: false },
  { id: "c5", label: "Draw / seeding completed", done: false },
  { id: "c6", label: "Referee sheets printed and distributed", done: false },
  { id: "c7", label: "Entry summary submitted to style admins", done: false },
  { id: "c8", label: "Venue and mat assignments confirmed", done: false },
  { id: "c9", label: "Results recording system ready", done: false },
];

function TournamentChecklist() {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const doneCount = checked.size;
  const total = CHECKLIST_ITEMS.length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-400 text-xs">Pre-event checklist</span>
        <span className="text-xs text-amber-400 font-mono">{doneCount}/{total} complete</span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-1.5 mb-3">
        <div
          className="bg-amber-500 h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${(doneCount / total) * 100}%` }}
        />
      </div>
      {CHECKLIST_ITEMS.map((item) => (
        <div
          key={item.id}
          className={`
            flex items-center gap-3 px-3 py-2 rounded cursor-pointer select-none
            border transition-colors
            ${checked.has(item.id)
              ? "bg-green-900/20 border-green-700/40 text-green-300"
              : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"
            }
          `}
          onClick={() => toggle(item.id)}
        >
          <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
            checked.has(item.id) ? "bg-green-600 border-green-500" : "border-slate-500"
          }`}>
            {checked.has(item.id) && (
              <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white fill-current">
                <path d="M10 3L5 8.5L2 5.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
          <span className={`text-xs ${checked.has(item.id) ? "line-through opacity-60" : ""}`}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function TournamentPackShell({ eventId: _eventId, eventTitle, categoryCount = 0 }: TournamentPackShellProps) {
  const [showChecklist, setShowChecklist] = useState(false);

  const totalItems = PACK_ITEMS.reduce((acc, item) => {
    return acc + (item.perCategory ? categoryCount : 1);
  }, 0);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-amber-400" />
          <div>
            <div className="text-white font-semibold text-sm">Tournament Pack</div>
            <div className="text-slate-400 text-xs">{eventTitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-slate-700 text-slate-300 text-xs">{totalItems} files</Badge>
          <Button
            size="sm"
            disabled
            className="bg-amber-700/30 text-amber-300 border border-amber-700/50 hover:bg-amber-700/40 disabled:opacity-60 text-xs"
            title="Full pack export available in Phase 8"
          >
            <Download className="h-3 w-3 mr-1" />
            Download All (Phase 8)
          </Button>
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-2 px-3 py-2.5 bg-blue-900/20 border border-blue-700/30 rounded-lg text-xs text-blue-300">
        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
        <span>
          Pack generation will be available after drawsheets are finalised (Phase 8). Individual download buttons will be enabled once the draw engine is complete.
        </span>
      </div>

      {/* Pack items list */}
      <div className="space-y-2">
        {PACK_ITEMS.map((item) => (
          <PackItemRow key={item.id} item={item} categoryCount={categoryCount} />
        ))}
      </div>

      {/* Checklist toggle */}
      <Card className="border-slate-700 bg-slate-800/30">
        <CardHeader
          className="py-3 px-4 cursor-pointer"
          onClick={() => setShowChecklist((v) => !v)}
        >
          <CardTitle className="flex items-center justify-between text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              Pre-Event Operations Checklist
            </div>
            {showChecklist ? (
              <ChevronUp className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            )}
          </CardTitle>
          {!showChecklist && (
            <CardDescription className="text-xs text-slate-500 mt-0">
              Track readiness before event day — click to expand
            </CardDescription>
          )}
        </CardHeader>
        {showChecklist && (
          <CardContent className="pt-0 pb-4 px-4">
            <TournamentChecklist />
          </CardContent>
        )}
      </Card>
    </div>
  );
}
