import { useState, useRef, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart3,
  Users,
  AlertCircle,
  ShieldAlert,
  Clock,
  Printer,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  FileText,
  TrendingUp,
} from "lucide-react";

interface EventSummary {
  event: { id: string; title: string; date: string; venue: string | null };
  totals: {
    totalEntries: number;
    totalFees: number;
    indemnityPending: number;
    membershipPending: number;
    lateFeeCount: number;
  };
  categoryStats: Array<{
    id: string;
    name: string;
    discipline: string;
    gender: string | null;
    minAge: number | null;
    maxAge: number | null;
    maxEntries: number | null;
    currentEntries: number;
    isFull: boolean;
    fillPercent: number | null;
    totalFees: number;
  }>;
  invoiceChecks: Record<string, { lineTotal: number; grandTotal: number; match: boolean }>;
  styleBreakdown: Array<{
    styleName: string;
    entryCount: number;
    baseFeeTotal: number;
    adminFeeTotal: number;
    divisionFeeTotal: number;
    lateFeeTotal: number;
    grandTotal: number;
    integrityOk: boolean;
    athletes: Array<{
      id: string;
      athleteName: string;
      nkfAthleteId: string | null;
      athleteClub: string | null;
      ageOnEventDate: number;
      categoryName: string;
      baseFee: number;
      adminFee: number;
      divisionFee: number;
      lateFeeAmount: number;
      totalFee: number;
      lateFeeApplied: boolean | null;
      indemnityStatus: string;
      membershipStatus: string;
    }>;
  }>;
  genderBreakdown: Record<string, number>;
  ageBands: Record<string, number>;
}

interface Props {
  eventId: string;
  adminToken: string;
}

function FillBar({ current, max }: { current: number; max: number | null }) {
  if (!max) return <span className="text-slate-500 text-xs">No cap</span>;
  const pct = Math.min(100, Math.round((current / max) * 100));
  const color = pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-400" : "bg-green-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden min-w-[60px]">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-slate-400 tabular-nums">{current}/{max}</span>
    </div>
  );
}

function StatCard({ icon, label, value, sub }: { icon: ReactNode; label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4 flex flex-col gap-1">
      <div className="flex items-center gap-2 text-slate-400 text-xs">{icon}{label}</div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

function InvoiceView({ summary, styleName, onClose }: { summary: EventSummary; styleName: string; onClose: () => void }) {
  const printRef = useRef<HTMLDivElement>(null);
  const styleData = summary.styleBreakdown.find(s => s.styleName === styleName);
  if (!styleData) return null;

  const handlePrint = () => {
    const el = printRef.current;
    if (!el) return;
    const printWin = window.open("", "_blank", "width=900,height=700");
    if (!printWin) return;
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>NKF Invoice – ${styleName}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: Arial, sans-serif; font-size: 12px; color: #1a1a1a; padding: 24px; }
          h1 { font-size: 20px; font-weight: 700; }
          h2 { font-size: 14px; font-weight: 600; margin-top: 16px; margin-bottom: 6px; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #1a1a1a; padding-bottom: 12px; margin-bottom: 16px; }
          .nkf-brand { font-size: 22px; font-weight: 900; color: #1a56db; letter-spacing: -0.5px; }
          .nkf-sub { font-size: 11px; color: #555; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th { background: #f0f0f0; text-align: left; padding: 6px 8px; font-size: 11px; border: 1px solid #ddd; }
          td { padding: 5px 8px; border: 1px solid #ddd; vertical-align: top; }
          .text-right { text-align: right; }
          .total-row { font-weight: 700; background: #f9f9f9; }
          .late { color: #b45309; }
          .footer { margin-top: 24px; font-size: 10px; color: #888; border-top: 1px solid #ddd; padding-top: 8px; }
          .grand-total { margin-top: 12px; font-size: 15px; font-weight: 700; text-align: right; }
          .warn { color: #b45309; font-size: 10px; }
        </style>
      </head>
      <body>
        ${el.innerHTML}
        <script>window.onload=()=>{ window.print(); setTimeout(()=>window.close(),500); }</script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  const invoiceNumber = `NKF-${summary.event.id.slice(0, 6).toUpperCase()}-${styleName.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;
  const today = new Date().toLocaleDateString("en-NA", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto py-8 px-4">
      <div className="bg-white w-full max-w-4xl rounded-xl shadow-2xl">
        {/* Print toolbar */}
        <div className="bg-slate-800 rounded-t-xl px-6 py-3 flex items-center justify-between">
          <span className="text-white font-semibold text-sm">Invoice Preview — {styleName}</span>
          <div className="flex gap-2">
            <Button size="sm" onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 text-white gap-1">
              <Printer className="h-4 w-4" /> Print / Save PDF
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose} className="text-slate-300 hover:text-white">Close</Button>
          </div>
        </div>

        {/* Invoice content (also used for print) */}
        <div ref={printRef} className="p-8 text-gray-900">
          {/* Header */}
          <div className="flex justify-between border-b-2 border-gray-900 pb-4 mb-6">
            <div>
              <div className="text-2xl font-black text-blue-700 tracking-tight">NKF</div>
              <div className="text-xs text-gray-500">Namibia Karate Federation</div>
              <div className="text-xs text-gray-500 mt-1">P.O. Box — Windhoek, Namibia</div>
              <div className="text-xs text-gray-500">info@nkf.na</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold">INVOICE</div>
              <div className="text-xs text-gray-500 mt-1">Invoice No: {invoiceNumber}</div>
              <div className="text-xs text-gray-500">Date: {today}</div>
              <div className="text-xs text-gray-500 mt-2 font-semibold">{styleName}</div>
            </div>
          </div>

          {/* Event details */}
          <div className="mb-4 text-sm">
            <div className="font-semibold">{summary.event.title}</div>
            <div className="text-gray-500 text-xs">{summary.event.date}{summary.event.venue ? ` · ${summary.event.venue}` : ""}</div>
          </div>

          {/* Athlete table */}
          <h2 className="font-semibold text-sm mb-2 mt-4">Entry Details</h2>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left p-2 border border-gray-300">Athlete</th>
                <th className="text-left p-2 border border-gray-300">NKF ID</th>
                <th className="text-left p-2 border border-gray-300">Age</th>
                <th className="text-left p-2 border border-gray-300">Category</th>
                <th className="text-right p-2 border border-gray-300">Base Fee</th>
                <th className="text-right p-2 border border-gray-300">Admin Fee</th>
                <th className="text-right p-2 border border-gray-300">Division Fee</th>
                <th className="text-right p-2 border border-gray-300">Late Penalty</th>
                <th className="text-right p-2 border border-gray-300 font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              {styleData.athletes.map((a, i) => (
                <tr key={a.id} className={i % 2 === 0 ? "" : "bg-gray-50"}>
                  <td className="p-2 border border-gray-300">{a.athleteName}</td>
                  <td className="p-2 border border-gray-300 font-mono">{a.nkfAthleteId || "—"}</td>
                  <td className="p-2 border border-gray-300">{a.ageOnEventDate}</td>
                  <td className="p-2 border border-gray-300">{a.categoryName}</td>
                  <td className="p-2 border border-gray-300 text-right">{a.baseFee > 0 ? `NAD ${a.baseFee.toFixed(2)}` : "—"}</td>
                  <td className="p-2 border border-gray-300 text-right">{a.adminFee > 0 ? `NAD ${a.adminFee.toFixed(2)}` : "—"}</td>
                  <td className="p-2 border border-gray-300 text-right">{a.divisionFee > 0 ? `NAD ${a.divisionFee.toFixed(2)}` : "—"}</td>
                  <td className={`p-2 border border-gray-300 text-right ${a.lateFeeApplied ? "text-amber-700 font-semibold" : "text-gray-400"}`}>
                    {a.lateFeeAmount > 0 ? `NAD ${a.lateFeeAmount.toFixed(2)}` : "—"}
                  </td>
                  <td className="p-2 border border-gray-300 text-right font-semibold">NAD {a.totalFee.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold bg-gray-100">
                <td colSpan={4} className="p-2 border border-gray-300 text-right text-xs">Subtotals</td>
                <td className="p-2 border border-gray-300 text-right">NAD {styleData.baseFeeTotal.toFixed(2)}</td>
                <td className="p-2 border border-gray-300 text-right">NAD {styleData.adminFeeTotal.toFixed(2)}</td>
                <td className="p-2 border border-gray-300 text-right">NAD {styleData.divisionFeeTotal.toFixed(2)}</td>
                <td className="p-2 border border-gray-300 text-right">{styleData.lateFeeTotal > 0 ? `NAD ${styleData.lateFeeTotal.toFixed(2)}` : "—"}</td>
                <td className="p-2 border border-gray-300 text-right">NAD {styleData.grandTotal.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>

          {/* Grand total */}
          <div className="mt-6 text-right">
            <div className="inline-block text-right">
              {styleData.baseFeeTotal > 0 && (
                <div className="flex justify-between gap-8 text-sm"><span className="text-gray-500">Base fees</span><span>NAD {styleData.baseFeeTotal.toFixed(2)}</span></div>
              )}
              {styleData.adminFeeTotal > 0 && (
                <div className="flex justify-between gap-8 text-sm"><span className="text-gray-500">Admin fees</span><span>NAD {styleData.adminFeeTotal.toFixed(2)}</span></div>
              )}
              {styleData.divisionFeeTotal > 0 && (
                <div className="flex justify-between gap-8 text-sm"><span className="text-gray-500">Division fees</span><span>NAD {styleData.divisionFeeTotal.toFixed(2)}</span></div>
              )}
              {styleData.lateFeeTotal > 0 && (
                <div className="flex justify-between gap-8 text-sm text-amber-700 font-semibold"><span>Late penalties</span><span>NAD {styleData.lateFeeTotal.toFixed(2)}</span></div>
              )}
              <div className="flex justify-between gap-8 text-base font-bold border-t-2 border-gray-900 mt-2 pt-2">
                <span>GRAND TOTAL</span><span>NAD {styleData.grandTotal.toFixed(2)}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">{styleData.entryCount} entr{styleData.entryCount === 1 ? "y" : "ies"}</div>
            </div>
          </div>

          <div className="mt-8 text-xs text-gray-400 border-t border-gray-200 pt-4">
            <p>This invoice was generated by the Namibia Karate Federation Tournament Management System.</p>
            <p>Please remit payment to NKF as per official communication. This document serves as a formal entry record.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminInvoiceDashboard({ eventId, adminToken }: Props) {
  const [selectedInvoiceStyle, setSelectedInvoiceStyle] = useState<string | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [styleFilter, setStyleFilter] = useState<string>("all");

  const { data: summary, isLoading, error } = useQuery<EventSummary>({
    queryKey: ["/api/admin/events", eventId, "summary"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/events/${eventId}/summary`, {
        headers: { "X-Admin-Password": adminToken },
      });
      if (!res.ok) throw new Error("Failed to fetch event summary");
      return res.json();
    },
  });

  if (isLoading) {
    return <div className="text-center py-8 text-slate-400">Loading dashboard…</div>;
  }
  if (error || !summary) {
    return <div className="text-center py-8 text-red-400">Failed to load event summary.</div>;
  }

  const { totals, categoryStats, styleBreakdown, genderBreakdown, ageBands } = summary;

  const filteredStyle = styleFilter === "all" ? styleBreakdown : styleBreakdown.filter(s => s.styleName === styleFilter);

  return (
    <div className="space-y-6">
      {/* Invoice modal */}
      {selectedInvoiceStyle && (
        <InvoiceView
          summary={summary}
          styleName={selectedInvoiceStyle}
          onClose={() => setSelectedInvoiceStyle(null)}
        />
      )}

      {/* Headline stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <StatCard
          icon={<Users className="h-3 w-3" />}
          label="Total Entries"
          value={totals.totalEntries}
        />
        <StatCard
          icon={<FileText className="h-3 w-3" />}
          label="Total Fees"
          value={`NAD ${totals.totalFees.toFixed(2)}`}
        />
        <StatCard
          icon={<Clock className="h-3 w-3 text-amber-400" />}
          label="Indemnity Pending"
          value={totals.indemnityPending}
          sub={totals.indemnityPending > 0 ? "Need attention" : "All clear"}
        />
        <StatCard
          icon={<ShieldAlert className="h-3 w-3 text-orange-400" />}
          label="Membership Pending"
          value={totals.membershipPending}
          sub={totals.membershipPending > 0 ? "Need attention" : "All clear"}
        />
        <StatCard
          icon={<AlertCircle className="h-3 w-3 text-amber-400" />}
          label="Late Fee Applied"
          value={totals.lateFeeCount}
          sub={totals.lateFeeCount > 0 ? "Late registrations" : "None"}
        />
      </div>

      {/* Category fill status */}
      <div>
        <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
          <BarChart3 className="h-4 w-4" /> Category Fill Status
        </h3>
        {categoryStats.length === 0 ? (
          <p className="text-slate-500 text-sm">No categories defined for this event.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {categoryStats.map(cat => (
              <div
                key={cat.id}
                className="bg-slate-800/60 border border-slate-700 rounded-lg px-4 py-3 cursor-pointer hover:border-slate-500 transition-colors"
                onClick={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-white text-sm font-medium">{cat.name}</span>
                    {cat.isFull && (
                      <Badge className="bg-red-700/40 text-red-400 border-red-700 text-xs py-0 px-1.5">FULL</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">{cat.discipline}</span>
                    {expandedCategory === cat.id ? (
                      <ChevronUp className="h-3 w-3 text-slate-500" />
                    ) : (
                      <ChevronDown className="h-3 w-3 text-slate-500" />
                    )}
                  </div>
                </div>
                <FillBar current={cat.currentEntries} max={cat.maxEntries} />
                {expandedCategory === cat.id && (
                  <div className="mt-2 pt-2 border-t border-slate-700 grid grid-cols-2 gap-1 text-xs text-slate-400">
                    {cat.gender && <span>Gender: {cat.gender}</span>}
                    {(cat.minAge || cat.maxAge) && (
                      <span>Ages: {cat.minAge ?? "—"} – {cat.maxAge ?? "—"}</span>
                    )}
                    {cat.fillPercent !== null && <span>Fill: {cat.fillPercent}%</span>}
                    {cat.totalFees > 0 && <span>Fees: NAD {cat.totalFees.toFixed(2)}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Breakdown grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Gender breakdown */}
        <div className="bg-slate-800/40 border border-slate-700 rounded-lg p-4">
          <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wide flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> Gender Breakdown
          </h4>
          {Object.keys(genderBreakdown).length === 0 ? (
            <p className="text-slate-500 text-xs">No data</p>
          ) : (
            <div className="space-y-1.5">
              {Object.entries(genderBreakdown).map(([gender, count]) => (
                <div key={gender} className="flex items-center justify-between text-sm">
                  <span className="text-slate-300 capitalize">{gender}</span>
                  <span className="text-white font-medium">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Age band breakdown */}
        <div className="bg-slate-800/40 border border-slate-700 rounded-lg p-4">
          <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wide flex items-center gap-1">
            <Users className="h-3 w-3" /> Age Band Breakdown
          </h4>
          {Object.keys(ageBands).length === 0 ? (
            <p className="text-slate-500 text-xs">No data</p>
          ) : (
            <div className="space-y-1.5">
              {Object.entries(ageBands).sort().map(([band, count]) => (
                <div key={band} className="flex items-center justify-between text-sm">
                  <span className="text-slate-300">{band}</span>
                  <span className="text-white font-medium">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Per-style invoice section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
            <FileText className="h-4 w-4" /> Per-Style Invoice
          </h3>
          {styleBreakdown.length > 1 && (
            <Select value={styleFilter} onValueChange={setStyleFilter}>
              <SelectTrigger className="w-52 h-8 bg-slate-800 border-slate-600 text-xs">
                <SelectValue placeholder="All styles" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600">
                <SelectItem value="all">All styles</SelectItem>
                {styleBreakdown.map(s => (
                  <SelectItem key={s.styleName} value={s.styleName}>{s.styleName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {filteredStyle.length === 0 ? (
          <p className="text-slate-500 text-sm">No entries yet.</p>
        ) : (
          <div className="space-y-3">
            {filteredStyle.map(style => (
              <div key={style.styleName} className="bg-slate-800/60 border border-slate-700 rounded-lg p-4">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <div className="font-semibold text-white flex items-center gap-2">
                      {style.styleName}
                      {style.integrityOk === false && (
                        <Badge className="bg-red-700/40 text-red-400 border-red-700 text-xs py-0 px-1.5" title="Fee total mismatch — line items do not sum to grand total">
                          ⚠ Fee Mismatch
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{style.entryCount} entr{style.entryCount === 1 ? "y" : "ies"}</div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setSelectedInvoiceStyle(style.styleName)}
                    className="bg-blue-700 hover:bg-blue-600 text-white gap-1 text-xs h-8"
                  >
                    <Printer className="h-3 w-3" /> Print Invoice
                  </Button>
                </div>

                {/* Fee breakdown */}
                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  {style.baseFeeTotal > 0 && (
                    <div className="bg-slate-700/40 rounded px-2 py-1.5">
                      <div className="text-slate-400">Base Fees</div>
                      <div className="text-white font-semibold">NAD {style.baseFeeTotal.toFixed(2)}</div>
                    </div>
                  )}
                  {style.adminFeeTotal > 0 && (
                    <div className="bg-slate-700/40 rounded px-2 py-1.5">
                      <div className="text-slate-400">Admin Fees</div>
                      <div className="text-white font-semibold">NAD {style.adminFeeTotal.toFixed(2)}</div>
                    </div>
                  )}
                  {style.divisionFeeTotal > 0 && (
                    <div className="bg-slate-700/40 rounded px-2 py-1.5">
                      <div className="text-slate-400">Division Fees</div>
                      <div className="text-white font-semibold">NAD {style.divisionFeeTotal.toFixed(2)}</div>
                    </div>
                  )}
                  {style.lateFeeTotal > 0 && (
                    <div className="bg-amber-800/30 border border-amber-700/40 rounded px-2 py-1.5">
                      <div className="text-amber-400">Late Penalties</div>
                      <div className="text-amber-300 font-semibold">NAD {style.lateFeeTotal.toFixed(2)}</div>
                    </div>
                  )}
                  <div className="bg-blue-800/30 border border-blue-700/40 rounded px-2 py-1.5">
                    <div className="text-blue-300">TOTAL OWED</div>
                    <div className="text-blue-200 font-bold text-sm">NAD {style.grandTotal.toFixed(2)}</div>
                  </div>
                </div>

                {/* Athlete mini-list */}
                <div className="mt-3 space-y-1">
                  {style.athletes.map(a => (
                    <div key={a.id} className="flex items-center justify-between text-xs text-slate-400 py-0.5 border-b border-slate-700/50 last:border-0">
                      <div className="flex items-center gap-2">
                        <span className="text-white">{a.athleteName}</span>
                        {a.nkfAthleteId && <span className="font-mono text-slate-500">{a.nkfAthleteId}</span>}
                        <span className="text-slate-500">{a.categoryName}</span>
                        {a.indemnityStatus !== "received" && (
                          <span className="text-amber-400 flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" /> Indemnity</span>
                        )}
                        {a.membershipStatus === "membership_pending" && (
                          <span className="text-orange-400 flex items-center gap-0.5"><ShieldAlert className="h-2.5 w-2.5" /> Membership</span>
                        )}
                        {a.indemnityStatus === "received" && a.membershipStatus === "current" && (
                          <span className="text-green-400 flex items-center gap-0.5"><CheckCircle2 className="h-2.5 w-2.5" /></span>
                        )}
                      </div>
                      <span className="text-white font-medium shrink-0 ml-4">
                        NAD {a.totalFee.toFixed(2)}
                        {a.lateFeeApplied && <span className="text-amber-400 ml-1">+L</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
