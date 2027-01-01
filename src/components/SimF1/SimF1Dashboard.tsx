import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import routes from "../../_constants/routes";
import { SimF1 } from "../../_constants/constants";
import { useLeagueStore } from "../../context/LeagueContext";
import { useSimF1Store } from "../../context/SimF1Context";
import { formatLapTimeMs } from "../../models/f1Models";
import { SimF1PageShell } from "./SimF1Nav";

export const SimF1Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { setSelectedLeague } = useLeagueStore();
  const {
    teams,
    drivers,
    activeTeam,
    members,
    preseasonTests,
    news,
    isLoading,
  } = useSimF1Store();

  const sortedConstructors = useMemo(
    () =>
      [...teams].sort(
        (a, b) =>
          b.ConstructorsPts - a.ConstructorsPts ||
          a.PrevSeasonRank - b.PrevSeasonRank,
      ),
    [teams],
  );

  const sortedDrivers = useMemo(
    () =>
      [...drivers]
        .filter((d) => d.CurrentSeries === "F1" && !d.IsRetired)
        .sort(
          (a, b) =>
            b.SeasonPoints - a.SeasonPoints || b.SeasonWins - a.SeasonWins,
        )
        .slice(0, 22),
    [drivers],
  );

  const teamMembers = useMemo(
    () => members.filter((m) => m.F1TeamID === activeTeam?.ID && m.IsActive),
    [members, activeTeam],
  );

  return (
    <SimF1PageShell>
      {isLoading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
          Loading SimF1 paddock...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Constructors Standings */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h2 className="mb-3 text-lg font-semibold">
              Constructors&apos; Championship
            </h2>
            <div className="space-y-2">
              {sortedConstructors.map((t, idx) => (
                <div
                  key={t.ID}
                  className="flex items-center justify-between rounded-lg bg-slate-800/60 px-3 py-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 text-xs font-bold text-slate-400">
                      {idx + 1}
                    </span>
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: t.ColorPrimary }}
                    />
                    <span className="font-medium">{t.ShortName}</span>
                  </div>
                  <span className="font-bold text-amber-300">
                    {t.ConstructorsPts} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Drivers Standings */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h2 className="mb-3 text-lg font-semibold">
              Drivers&apos; Championship
            </h2>
            <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
              {sortedDrivers.map((d, idx) => (
                <div
                  key={d.ID}
                  className="flex items-center justify-between rounded-lg bg-slate-800/60 px-3 py-1.5 text-sm"
                >
                  <div>
                    <span className="mr-2 text-xs text-slate-400">
                      {idx + 1}.
                    </span>
                    <span className="font-medium">
                      {d.FirstName} {d.LastName}
                    </span>
                  </div>
                  <span className="font-semibold text-sky-300">
                    {d.SeasonPoints} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Team Staff & Paddock News */}
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-2 text-lg font-semibold">
                {activeTeam?.ShortName} Staff &amp; Roles
              </h2>
              <div className="mb-3 space-y-1 text-xs text-slate-300">
                {teamMembers.length === 0 ? (
                  <p className="text-slate-400">
                    No users assigned yet. Apply via Available Teams.
                  </p>
                ) : (
                  teamMembers.map((m) => (
                    <div
                      key={m.ID}
                      className="flex justify-between rounded bg-slate-800 px-2.5 py-1.5"
                    >
                      <span>{m.Username || m.FirebaseUID}</span>
                      <span className="font-semibold text-emerald-400">
                        {m.Role}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedLeague(SimF1);
                  navigate(routes.AVAILABLE_TEAMS);
                }}
                className="w-full rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
              >
                Apply for Open Team Seat
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <h2 className="mb-2 text-lg font-semibold">Paddock News</h2>
              <div className="max-h-60 space-y-2 overflow-y-auto text-xs">
                {news.length === 0 ? (
                  <p className="text-slate-400">No paddock news yet.</p>
                ) : (
                  news.map((n) => (
                    <div
                      key={n.ID}
                      className="rounded-lg border border-slate-800 bg-slate-800/50 p-2.5"
                    >
                      <div className="font-semibold text-white">
                        {n.Headline}
                      </div>
                      <div className="mt-0.5 text-slate-400">{n.Body}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Pre-season Testing Telemetry */}
          {preseasonTests.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 lg:col-span-3">
              <h2 className="mb-3 text-lg font-semibold">
                Pre-Season Testing Classification
              </h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {preseasonTests.slice(0, 12).map((rec, idx) => (
                  <div
                    key={rec.ID}
                    className="rounded-lg bg-slate-800/70 p-2.5 text-xs"
                  >
                    <div className="flex justify-between font-semibold">
                      <span>
                        P{idx + 1} {rec.DriverName}
                      </span>
                      <span className="text-sky-300">
                        {formatLapTimeMs(rec.BestLapMs)}
                      </span>
                    </div>
                    <div className="mt-1 text-slate-400">
                      {rec.TeamName} • {rec.LapsCompleted} laps • Reliability:{" "}
                      {rec.ReliabilityScore.toFixed(0)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </SimF1PageShell>
  );
};
