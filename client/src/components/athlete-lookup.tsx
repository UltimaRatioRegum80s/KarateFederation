import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, User, Check, X } from "lucide-react";
import type { Athlete } from "@shared/schema";

interface AthleteLookupProps {
  onSelect: (athlete: Athlete | null) => void;
  onManualEntry: () => void;
  selectedAthlete?: Athlete | null;
  placeholder?: string;
}

export function AthleteLookup({ onSelect, onManualEntry, selectedAthlete, placeholder = "Search by name or NKF ID..." }: AthleteLookupProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<Athlete[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.length < 2) {
      setResults([]);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        if (searchQuery.startsWith("NKF-")) {
          const res = await fetch(`/api/athletes/by-nkf-id/${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            const athlete = await res.json();
            setResults([athlete]);
          } else {
            setResults([]);
          }
        } else {
          const res = await fetch(`/api/athletes/search?q=${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            const athletes = await res.json();
            setResults(athletes.slice(0, 10));
          } else {
            setResults([]);
          }
        }
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      }
      setIsSearching(false);
      setShowResults(true);
    }, 300);
  }, [searchQuery]);

  const handleSelect = (athlete: Athlete) => {
    onSelect(athlete);
    setShowResults(false);
    setSearchQuery("");
  };

  const handleClear = () => {
    onSelect(null);
    setSearchQuery("");
    setResults([]);
  };

  if (selectedAthlete) {
    return (
      <Card className="p-3 bg-green-900/20 border-green-500/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-600/30 rounded-full flex items-center justify-center">
              <Check className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <div className="font-medium text-white">
                {selectedAthlete.firstName} {selectedAthlete.lastName}
              </div>
              <div className="text-sm text-slate-400 flex items-center gap-2">
                {selectedAthlete.nkfAthleteId && (
                  <Badge variant="outline" className="text-xs">{selectedAthlete.nkfAthleteId}</Badge>
                )}
                <span>{selectedAthlete.club}</span>
                {selectedAthlete.styleName && <span>• {selectedAthlete.styleName}</span>}
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder={placeholder}
          className="pl-10 bg-slate-800 border-slate-600"
        />
      </div>

      {showResults && (
        <Card className="absolute z-50 w-full mt-1 bg-slate-800 border-slate-600 max-h-64 overflow-y-auto">
          {isSearching ? (
            <div className="p-4 text-center text-slate-400">Searching...</div>
          ) : results.length > 0 ? (
            <div className="divide-y divide-slate-700">
              {results.map((athlete) => (
                <button
                  key={athlete.id}
                  onClick={() => handleSelect(athlete)}
                  className="w-full p-3 text-left hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-slate-300" />
                    </div>
                    <div>
                      <div className="font-medium text-white">
                        {athlete.firstName} {athlete.lastName}
                      </div>
                      <div className="text-sm text-slate-400 flex items-center gap-2">
                        {athlete.nkfAthleteId && (
                          <Badge variant="outline" className="text-xs">{athlete.nkfAthleteId}</Badge>
                        )}
                        <span>{athlete.club}</span>
                        {athlete.belt && <span>• {athlete.belt}</span>}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : searchQuery.length >= 2 ? (
            <div className="p-4">
              <div className="text-slate-400 text-sm mb-2">No athletes found</div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setShowResults(false);
                  onManualEntry();
                }}
              >
                Enter details manually
              </Button>
            </div>
          ) : null}
        </Card>
      )}

      <div className="mt-2 text-xs text-slate-500">
        Search for an existing athlete, or{" "}
        <button 
          type="button"
          onClick={onManualEntry}
          className="text-blue-400 hover:underline"
        >
          enter details manually
        </button>
      </div>
    </div>
  );
}
