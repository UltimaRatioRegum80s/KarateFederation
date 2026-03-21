/**
 * Referee Sheet Block Component — Phase 5 Scaffolding
 *
 * Standalone printable React component for a referee match sheet.
 * Includes: event header, category label, date, referee name fields,
 * and a match results table with blank rows.
 *
 * Usage:
 *   <RefereeSheet ... />
 *   or open in a print window — import '@/styles/print.css' alongside.
 *
 * NOT wired to backend. Phase 8 will populate real match data.
 */

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, FileText } from "lucide-react";
import "@/styles/print.css";

// ─── Types ─────────────────────────────────────────────────────────────────

export interface MatchRow {
  matchNo: string | number;
  redAthlete?: string;
  redClub?: string;
  blueAthlete?: string;
  blueClub?: string;
  winner?: string;
  score?: string;
  notes?: string;
}

export interface RefereeSheetProps {
  eventTitle?: string;
  categoryName?: string;
  discipline?: string;
  gender?: string;
  venue?: string;
  date?: string;
  matNumber?: string | number;
  refereeChief?: string;
  referee1?: string;
  referee2?: string;
  referee3?: string;
  scorekeeper?: string;
  matches?: MatchRow[];
  matchCount?: number;
}

// ─── Print helper ─────────────────────────────────────────────────────────

function printSheet(container: HTMLElement | null) {
  if (!container) return;

  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) return;

  const styles = `
    <style>
      @page { size: A4 portrait; margin: 12mm 12mm 12mm 12mm; }
      body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 11pt; color: #111; background: white; margin: 0; padding: 0; }
      .sheet-header { border-bottom: 2px solid #1a1a3e; padding-bottom: 8pt; margin-bottom: 12pt; display: flex; align-items: center; justify-content: space-between; }
      .sheet-org { font-size: 8pt; color: #555; text-align: right; }
      .sheet-title { font-size: 16pt; font-weight: 700; color: #1a1a3e; }
      .sheet-subtitle { font-size: 10pt; color: #333; }
      .field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8pt 20pt; margin-bottom: 10pt; }
      .field-group { display: flex; flex-direction: column; }
      .field-label { font-size: 7pt; font-weight: 700; color: #555; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 2pt; }
      .field-value { border-bottom: 1px solid #999; min-height: 16pt; font-size: 10pt; padding: 1pt 0; }
      .section-title { font-size: 8pt; font-weight: 700; color: #1a1a3e; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #ddd; padding-bottom: 3pt; margin: 10pt 0 6pt; }
      table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
      thead th { background: #1a1a3e; color: white; padding: 4pt 5pt; text-align: left; font-weight: 600; font-size: 7.5pt; }
      tbody td { border: 1px solid #ccc; padding: 5pt; vertical-align: top; min-height: 22pt; }
      tbody tr:nth-child(even) td { background: #f8f9fa; }
      .match-no { text-align: center; font-weight: 700; color: #1a1a3e; width: 28pt; }
      .signature-row { display: flex; gap: 20pt; margin-top: 24pt; }
      .sig-block { flex: 1; border-top: 1px solid #999; padding-top: 4pt; font-size: 7.5pt; color: #555; }
      .footer-note { margin-top: 10pt; font-size: 7pt; color: #999; border-top: 1px solid #eee; padding-top: 6pt; text-align: center; }
      .nkf-seal { font-size: 9pt; font-weight: 700; color: #1a1a3e; }
    </style>
  `;

  printWindow.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Referee Sheet</title>${styles}</head><body>${container.innerHTML}</body></html>`);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 400);
}

// ─── Field block ─────────────────────────────────────────────────────────

function FieldBlock({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">{label}</span>
      <span className="border-b border-slate-500 text-white text-xs py-0.5 min-h-[18px] print-field">
        {value || ""}
      </span>
    </div>
  );
}

// ─── Sheet content (shared between screen and print) ──────────────────────

function SheetContent({ props }: { props: RefereeSheetProps }) {
  const {
    eventTitle = "NKF Open Championship",
    categoryName = "Senior Male Kumite -75kg",
    discipline = "Kumite",
    gender,
    venue,
    date,
    matNumber,
    refereeChief,
    referee1,
    referee2,
    referee3,
    scorekeeper,
    matches,
    matchCount = 8,
  } = props;

  const rows: MatchRow[] = matches?.length
    ? matches
    : Array.from({ length: matchCount }, (_, i) => ({ matchNo: i + 1 }));

  return (
    <div id="referee-sheet-content" className="print-referee-sheet font-sans text-black bg-white p-4 rounded-xl border border-slate-700 print:border-none print:p-0">
      {/* Header */}
      <div className="sheet-header flex items-start justify-between border-b-2 border-slate-800 pb-3 mb-4">
        <div>
          <div className="text-lg font-bold text-slate-900 sheet-title">{eventTitle}</div>
          <div className="text-sm text-slate-600 sheet-subtitle">
            {categoryName}
            {discipline && <span className="ml-2 text-slate-400">— {discipline}</span>}
            {gender && <span className="ml-2 text-slate-400">({gender})</span>}
          </div>
        </div>
        <div className="text-right sheet-org">
          <div className="font-bold text-xs text-slate-800 nkf-seal">NAMIBIA KARATE FEDERATION</div>
          <div className="text-[10px] text-slate-500">Official Referee Match Sheet</div>
          {matNumber !== undefined && (
            <div className="text-[10px] font-bold text-amber-700 mt-0.5">Mat {matNumber}</div>
          )}
        </div>
      </div>

      {/* Fields grid */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 mb-4 field-grid">
        <FieldBlock label="Event Date" value={date} />
        <FieldBlock label="Venue" value={venue} />
        <FieldBlock label="Chief Referee" value={refereeChief} />
        <FieldBlock label="Scorekeeper" value={scorekeeper} />
        <FieldBlock label="Referee 1 (Corner)" value={referee1} />
        <FieldBlock label="Referee 2 (Corner)" value={referee2} />
        <FieldBlock label="Referee 3 (Corner)" value={referee3} />
        <FieldBlock label="Category / Division" value={categoryName} />
      </div>

      {/* Match results table */}
      <div className="text-[9px] font-bold text-slate-600 uppercase tracking-wider border-b border-slate-300 pb-1 mb-2 section-title">
        Match Results
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse match-table">
          <thead>
            <tr className="bg-slate-800 text-white">
              <th className="px-2 py-1.5 text-left font-semibold text-[10px] w-8">M#</th>
              <th className="px-2 py-1.5 text-left font-semibold text-[10px]">Red (Aka)</th>
              <th className="px-2 py-1.5 text-left font-semibold text-[10px] hidden sm:table-cell">Club</th>
              <th className="px-2 py-1.5 text-left font-semibold text-[10px]">Blue (Shiro)</th>
              <th className="px-2 py-1.5 text-left font-semibold text-[10px] hidden sm:table-cell">Club</th>
              <th className="px-2 py-1.5 text-left font-semibold text-[10px] w-16">Winner</th>
              <th className="px-2 py-1.5 text-left font-semibold text-[10px] w-20">Score</th>
              <th className="px-2 py-1.5 text-left font-semibold text-[10px] w-24 hidden md:table-cell">Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                <td className="border border-slate-200 px-2 py-2 text-center font-bold text-slate-700 match-no">
                  {row.matchNo}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-slate-800 min-h-[24px]">
                  {row.redAthlete || ""}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-slate-500 hidden sm:table-cell">
                  {row.redClub || ""}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-slate-800 min-h-[24px]">
                  {row.blueAthlete || ""}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-slate-500 hidden sm:table-cell">
                  {row.blueClub || ""}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-slate-700">
                  {row.winner || ""}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-slate-700">
                  {row.score || ""}
                </td>
                <td className="border border-slate-200 px-2 py-2 text-slate-500 hidden md:table-cell">
                  {row.notes || ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Signature row */}
      <div className="flex gap-6 mt-6 signature-row">
        {["Chief Referee", "Scorekeeper", "NKF Official"].map((role) => (
          <div key={role} className="flex-1 border-t border-slate-400 pt-1 sig-block">
            <div className="text-[9px] text-slate-500">{role}</div>
            <div className="text-[9px] text-slate-400 mt-3">Name & Signature</div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-2 border-t border-slate-200 text-[9px] text-slate-400 text-center footer-note">
        Namibia Karate Federation — Official Use Only — Retain this sheet for results verification
      </div>
    </div>
  );
}

// ─── Main exported component ──────────────────────────────────────────────

export function RefereeSheet(props: RefereeSheetProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    printSheet(contentRef.current);
  };

  return (
    <div className="space-y-3">
      {/* Controls (hidden when printing) */}
      <div className="flex items-center justify-between screen-only">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-amber-400" />
          <span className="text-white text-sm font-medium">Referee Sheet</span>
          <Badge className="bg-slate-700 text-slate-300 text-xs">Preview</Badge>
        </div>
        <Button
          size="sm"
          onClick={handlePrint}
          className="bg-slate-700 hover:bg-slate-600 text-white text-xs border border-slate-600"
        >
          <Printer className="h-3 w-3 mr-1.5" />
          Print Sheet
        </Button>
      </div>

      {/* Printable sheet content */}
      <div ref={contentRef}>
        <SheetContent props={props} />
      </div>
    </div>
  );
}

// ─── Multi-sheet batch (for a whole category) ─────────────────────────────

export interface MultiRefereeSheetProps {
  eventTitle?: string;
  categoryName?: string;
  discipline?: string;
  gender?: string;
  venue?: string;
  date?: string;
  matNumber?: string | number;
  sheets: RefereeSheetProps[];
}

export function MultiRefereeSheet({ sheets, ...shared }: MultiRefereeSheetProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePrintAll = () => {
    printSheet(containerRef.current);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between screen-only">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-amber-400" />
          <span className="text-white text-sm font-medium">Referee Sheets</span>
          <Badge className="bg-slate-700 text-slate-300 text-xs">{sheets.length} sheets</Badge>
        </div>
        <Button
          size="sm"
          onClick={handlePrintAll}
          className="bg-slate-700 hover:bg-slate-600 text-white text-xs border border-slate-600"
        >
          <Printer className="h-3 w-3 mr-1.5" />
          Print All
        </Button>
      </div>

      <div ref={containerRef} className="space-y-8">
        {sheets.map((sheetProps, i) => (
          <div key={i} className={i > 0 ? "page-break-before" : ""}>
            <SheetContent props={{ ...shared, ...sheetProps }} />
          </div>
        ))}
      </div>
    </div>
  );
}
