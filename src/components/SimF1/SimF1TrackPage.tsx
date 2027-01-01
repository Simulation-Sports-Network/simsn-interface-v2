import React, { useEffect, useMemo, useState } from "react";
import { f1Service } from "../../_services/f1Service";
import { useSimF1Store } from "../../context/SimF1Context";
import {
  RaceLapChart,
  RaceLapEvent,
  RaceResult,
} from "../../models/f1Models";
import { SimF1PageShell } from "./SimF1Nav";

// Closed F1 circuit control points (x, y in 600x340 SVG viewBox)
const TRACK_POINTS: Array<[number, number]> = [
  [120, 270],
  [260, 270],
  [410, 270],
  [510, 245],
  [540, 185],
  [495, 130],
  [410, 140],
  [355, 95],
  [290, 65],
  [210, 75],
  [165, 125],
  [115, 105],
  [65, 145],
  [65, 225],
];

const sampleCircuitPoint = (tNorm: number): { x: number; y: number } => {
  const n = TRACK_POINTS.length;
  const wrapped = ((tNorm % 1) + 1) % 1;
  const scaled = wrapped * n;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const p0 = TRACK_POINTS[idx % n];
  const p1 = TRACK_POINTS[(idx + 1) % n];
  return {
    x: p0[0] + (p1[0] - p0[0]) * frac,
    y: p0[1] + (p1[1] - p0[1]) * frac,
  };
};

const compoundBadge = (compound: string) => {
  if (compound === "Soft")
    return "bg-red-600 text-white border-red-400";
  if (compound === "Hard")
    return "bg-slate-100 text-slate-900 border-white";
  return "bg-amber-400 text-slate-950 border-amber-200";
};

export const SimF1TrackPage: React.FC = () => {
  const { calendar, teams, drivers, f1Timestamp } = useSimF1Store();

  const gpWeekends = useMemo(
    () => calendar.filter((w) => !w.IsPreseasonTest && w.RoundNumber > 0),
    [calendar],
  );

  const [selectedWeekendId, setSelectedWeekendId] = useState<number>(0);
  const [sessionType, setSessionType] = useState<"GrandPrix" | "Sprint">(
    "GrandPrix",
  );
  const [charts, setCharts] = useState<RaceLapChart[]>([]);
  const [events, setEvents] = useState<RaceLapEvent[]>([]);
  const [results, setResults] = useState<RaceResult[]>([]);
  const [currentLap, setCurrentLap] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(550);
  const [copyMsg, setCopyMsg] = useState<string>("");

  useEffect(() => {
    if (!selectedWeekendId && gpWeekends.length > 0) {
      const completed = gpWeekends.filter((w) => w.Status === "Completed");
      const pick =
        completed[completed.length - 1] ||
        gpWeekends.find((w) => w.RoundNumber === f1Timestamp?.Week) ||
        gpWeekends[0];
      setSelectedWeekendId(pick.ID);
    }
  }, [gpWeekends, f1Timestamp, selectedWeekendId]);

  const selectedWeekend = useMemo(
    () => gpWeekends.find((w) => w.ID === selectedWeekendId) || null,
    [gpWeekends, selectedWeekendId],
  );

  useEffect(() => {
    if (!selectedWeekend) return;
    setIsPlaying(false);
    f1Service
      .getWeekendResults(selectedWeekend.ID)
      .then((res) => {
        setCharts(res.lapCharts || []);
        setEvents(res.lapEvents || []);
        setResults(res.results || []);
        setCurrentLap(1);
      })
      .catch(() => {});
  }, [selectedWeekend]);

  const sessionCharts = useMemo(
    () => charts.filter((c) => c.SessionType === sessionType),
    [charts, sessionType],
  );

  const sessionEvents = useMemo(
    () =>
      events
        .filter((e) => e.SessionType === sessionType)
        .sort((a, b) => a.LapNumber - b.LapNumber || (a.ID || 0) - (b.ID || 0)),
    [events, sessionType],
  );

  const sessionResults = useMemo(
    () =>
      results
        .filter((r) => r.SessionType === sessionType)
        .sort((a, b) => a.FinishPosition - b.FinishPosition),
    [results, sessionType],
  );

  const maxLap = useMemo(() => {
    let m = 0;
    for (const c of sessionCharts) {
      if (c.LapNumber > m) m = c.LapNumber;
    }
    return m;
  }, [sessionCharts]);

  useEffect(() => {
    if (!isPlaying || maxLap === 0) return;
    if (currentLap >= maxLap) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setCurrentLap((l) => Math.min(maxLap, l + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentLap, maxLap, speedMs]);

  const currentOrder = useMemo(() => {
    return sessionCharts
      .filter((c) => c.LapNumber === currentLap)
      .sort((a, b) => a.Position - b.Position);
  }, [sessionCharts, currentLap]);

  const visibleEvents = useMemo(() => {
    return sessionEvents.filter((e) => e.LapNumber <= currentLap).reverse();
  }, [sessionEvents, currentLap]);

  const trackFlag = useMemo(() => {
    if (maxLap > 0 && currentLap >= maxLap) return "CHEQUERED FLAG";
    const lapEvs = sessionEvents.filter((e) => e.LapNumber === currentLap);
    if (lapEvs.some((e) => e.EventType === "RedFlag")) return "RED FLAG";
    if (lapEvs.some((e) => e.EventType === "SafetyCar")) return "SAFETY CAR";
    if (lapEvs.some((e) => e.EventType === "VSC")) return "VSC";
    return "GREEN FLAG";
  }, [sessionEvents, currentLap, maxLap]);

  const teamById = useMemo(() => {
    const m = new Map<number, (typeof teams)[number]>();
    for (const t of teams) m.set(t.ID, t);
    return m;
  }, [teams]);

  const driverById = useMemo(() => {
    const m = new Map<number, (typeof drivers)[number]>();
    for (const d of drivers) m.set(d.ID, d);
    return m;
  }, [drivers]);

  const trackPathD = useMemo(() => {
    return (
      TRACK_POINTS.map(
        ([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`,
      ).join(" ") + " Z"
    );
  }, []);

  const handleCopyDiscordStream = async () => {
    if (!selectedWeekend) return;
    setCopyMsg("");
    try {
      const payload = await f1Service.getDiscordStream(
        selectedWeekend.ID,
        "GrandPrix",
      );
      await navigator.clipboard.writeText(
        `**${payload.title}**\n\`\`\`\n${payload.lines.join("\n")}\n\`\`\``,
      );
      setCopyMsg("Discord stream copied to clipboard!");
    } catch (err: any) {
      setCopyMsg(err?.message || "Failed to copy Discord stream");
    }
  };

  return (
    <SimF1PageShell>
      {/* Controls Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select Grand Prix for The Track"
            value={selectedWeekend?.ID || ""}
            onChange={(e) => setSelectedWeekendId(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white"
          >
            {gpWeekends.map((w) => (
              <option key={w.ID} value={w.ID}>
                R{w.RoundNumber}: {w.GrandPrix} — {w.Status}
              </option>
            ))}
          </select>

          {selectedWeekend?.IsSprint && (
            <div className="flex gap-1 text-xs">
              {(["GrandPrix", "Sprint"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setSessionType(st);
                    setCurrentLap(1);
                    setIsPlaying(false);
                  }}
                  className={`rounded-lg px-3 py-1.5 font-semibold ${
                    sessionType === st
                      ? "bg-red-600 text-white"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={maxLap === 0}
            onClick={() => {
              if (currentLap >= maxLap) setCurrentLap(1);
              setIsPlaying((p) => !p);
            }}
            className="rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-40"
          >
            {isPlaying
              ? "Pause"
              : currentLap >= maxLap && maxLap > 0
                ? "Replay Race"
                : "Play Race"}
          </button>
          <button
            type="button"
            disabled={maxLap === 0}
            onClick={() => {
              setIsPlaying(false);
              setCurrentLap(1);
            }}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
          >
            Lap 1
          </button>
          <button
            type="button"
            disabled={maxLap === 0}
            onClick={() => {
              setIsPlaying(false);
              setCurrentLap(maxLap);
            }}
            className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
          >
            Final Lap
          </button>
          <select
            aria-label="Playback Speed"
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-white"
          >
            <option value={900}>1x</option>
            <option value={550}>2x</option>
            <option value={260}>4x</option>
            <option value={120}>8x</option>
          </select>
          <button
            type="button"
            disabled={maxLap === 0}
            onClick={handleCopyDiscordStream}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            Copy Discord Stream
          </button>
        </div>
      </div>

      {copyMsg && (
        <div className="mb-4 rounded-lg border border-indigo-500/40 bg-indigo-950/50 px-4 py-2 text-xs text-indigo-200">
          {copyMsg}
        </div>
      )}

      {maxLap === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
          This Grand Prix has not been simulated yet. Once the Commissioner runs
          Race Sunday, you can watch the full lap-by-lap race unfold on The
          Track.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Circuit Map + Scrubber + Commentary */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">
                    {selectedWeekend?.CircuitName} — {selectedWeekend?.GrandPrix}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Lap {currentLap} / {maxLap} • {selectedWeekend?.BaseWeather}
                  </p>
                </div>
                <span
                  className={`rounded-md px-3 py-1 text-xs font-bold ${
                    trackFlag === "RED FLAG"
                      ? "bg-red-700 text-white"
                      : trackFlag === "SAFETY CAR" || trackFlag === "VSC"
                        ? "bg-amber-500 text-slate-950"
                        : trackFlag === "CHEQUERED FLAG"
                          ? "bg-emerald-700 text-white"
                          : "bg-emerald-950/80 text-emerald-300"
                  }`}
                >
                  {trackFlag}
                </span>
              </div>

              <svg
                viewBox="0 0 600 330"
                className="w-full rounded-lg border border-slate-800 bg-slate-950"
                aria-label="Live Formula 1 Track Map"
              >
                {/* Outer kerb & asphalt */}
                <path
                  d={trackPathD}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="22"
                  strokeLinejoin="round"
                />
                <path
                  d={trackPathD}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="16"
                  strokeLinejoin="round"
                />
                {/* Start/Finish Line */}
                <line
                  x1="190"
                  y1="256"
                  x2="190"
                  y2="284"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeDasharray="4 3"
                />
                <text x="172" y="302" fill="#94a3b8" fontSize="10">
                  START/FIN
                </text>

                {/* Live Cars */}
                {currentOrder.map((car) => {
                  const team = teamById.get(car.F1TeamID);
                  const drv = driverById.get(car.DriverID);
                  const lapTimeMs = selectedWeekend?.BaseLapMs || 85000;
                  const gapFraction = (car.GapToLeaderMs % lapTimeMs) / lapTimeMs;
                  const leadProgress = (currentLap * 0.27) % 1;
                  const tPos = leadProgress - gapFraction;
                  const pt = sampleCircuitPoint(tPos);
                  const abbr = drv
                    ? drv.LastName.slice(0, 3).toUpperCase()
                    : `#${car.Position}`;

                  return (
                    <g
                      key={car.DriverID}
                      transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}
                      className="transition-transform duration-300"
                    >
                      <circle
                        r="7.5"
                        fill={team?.ColorPrimary || "#ef4444"}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x="10"
                        y="3"
                        fill="#e2e8f0"
                        fontSize="9"
                        fontWeight="bold"
                      >
                        {car.Position}.{abbr}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="mt-3 flex items-center gap-3 text-xs">
                <span className="w-16 text-slate-400">
                  Lap {currentLap}/{maxLap}
                </span>
                <input
                  aria-label="Lap Scrubber"
                  type="range"
                  min={1}
                  max={maxLap}
                  value={currentLap}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCurrentLap(Number(e.target.value));
                  }}
                  className="flex-1"
                />
              </div>
            </div>

            {/* Live Commentary Feed */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="mb-2 text-sm font-semibold text-white">
                Live Race Control &amp; Commentary (Through Lap {currentLap})
              </h3>
              <div className="max-h-56 space-y-1.5 overflow-y-auto font-mono text-[11px]">
                {visibleEvents.length === 0 ? (
                  <p className="text-slate-500">
                    Clean opening laps — no incidents logged yet.
                  </p>
                ) : (
                  visibleEvents.map((ev, idx) => (
                    <div
                      key={ev.ID || idx}
                      className={`rounded px-2 py-1 ${
                        ev.EventType === "RedFlag" ||
                        ev.EventType === "Crash" ||
                        ev.EventType === "EngineFailure"
                          ? "bg-red-950/50 text-red-300"
                          : ev.EventType === "SafetyCar" ||
                              ev.EventType === "VSC"
                            ? "bg-amber-950/40 text-amber-300"
                            : ev.EventType === "FastestLap"
                              ? "bg-purple-950/40 text-purple-300"
                              : "bg-slate-800/60 text-emerald-300"
                      }`}
                    >
                      <strong>[L{ev.LapNumber}]</strong> {ev.Description}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Live Timing Tower */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 lg:col-span-5">
            <h3 className="mb-3 text-sm font-semibold text-white">
              Live Timing Tower — Lap {currentLap}
            </h3>
            <div className="space-y-1 text-xs">
              {currentOrder.map((car) => {
                const team = teamById.get(car.F1TeamID);
                const drv = driverById.get(car.DriverID);
                const res = sessionResults.find(
                  (r) => r.DriverID === car.DriverID,
                );
                return (
                  <div
                    key={car.DriverID}
                    className="flex items-center justify-between rounded bg-slate-800/60 px-2.5 py-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 font-bold text-slate-400">
                        P{car.Position}
                      </span>
                      <span
                        className="h-3.5 w-1.5 rounded-sm"
                        style={{
                          backgroundColor: team?.ColorPrimary || "#64748b",
                        }}
                      />
                      <span className="font-semibold text-white">
                        {drv ? `${drv.FirstName[0]}. ${drv.LastName}` : `#${car.DriverID}`}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {team?.Abbreviation}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-300">
                        {car.Position === 1
                          ? "LEADER"
                          : `+${(car.GapToLeaderMs / 1000).toFixed(2)}s`}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.2 text-[10px] font-bold ${compoundBadge(car.Compound)}`}
                      >
                        {car.Compound ? car.Compound[0] : "M"}
                      </span>
                      <span className="w-10 text-right text-[10px] text-slate-400">
                        {car.PitStops}P
                      </span>
                      {res?.DNF && currentLap >= maxLap && (
                        <span className="rounded bg-red-900/70 px-1 text-[10px] text-red-200">
                          DNF
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </SimF1PageShell>
  );
};
