"use client";

import { useState } from "react";
import { SearchIcon } from "@/components/icons";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";

interface StationOption {
  id: string;
  name: string;
  city: string;
  state: string;
}

interface StationSelectorProps {
  states: string[];
  stations: StationOption[];
  value: { state: string; city: string; station: string } | null;
  onChange: (v: { state: string; city: string; station: string }) => void;
  loading?: boolean;
}

export default function StationSelector({
  states,
  stations,
  value,
  onChange,
  loading,
}: StationSelectorProps) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState(value?.state ?? "");
  const [city, setCity] = useState(value?.city ?? "");
  const [station, setStation] = useState(value?.station ?? "");

  const cities = Array.from(new Set(stations.filter((s) => s.state === state).map((s) => s.city))).sort();
  const filteredStations = stations.filter(
    (s) =>
      s.state === state &&
      s.city === city &&
      s.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search stations…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="flex flex-col gap-2" key={`state-${state}`}>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">State</label>
        <select
          value={state}
          onChange={(e) => {
            setState(e.target.value);
            setCity("");
            setStation("");
          }}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2" key={`city-${city}`}>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">City</label>
        <select
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setStation("");
          }}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          disabled={!cities.length}
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
          {!cities.length && <option disabled>No cities</option>}
        </select>
      </div>
      <div className="flex flex-col gap-2" key={`station-${station}`}>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Station</label>
        <select
          value={station}
          onChange={(e) => setStation(e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          disabled={!city || !filteredStations.length}
        >
          {filteredStations.map((s) => (
            <option key={`${s.state}|${s.city}|${s.name}`} value={s.name}>
              {s.name}
            </option>
          ))}
          {!filteredStations.length && <option disabled>No stations</option>}
        </select>
      </div>
      <div className="flex items-end gap-2">
        <Button
          onClick={() => {
            if (!state || !city || !station) return;
            onChange({ state, city, station });
          }}
          disabled={loading || !state || !city || !station}
        >
          {loading ? <span className="h-4 w-4" /> : <span className="h-4 w-4" />} Go
        </Button>
      </div>
    </div>
  );
}
