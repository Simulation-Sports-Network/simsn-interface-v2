import React, { useEffect, useMemo, useState } from "react";
import { f1Service } from "../../_services/f1Service";
import { useSimF1Store } from "../../context/SimF1Context";
import {
  CashLedger,
  CostCapLedger,
  FeederStanding,
  ScoutedDriverView,
  SponsorOffer,
} from "../../models/f1Models";
import { SimF1PageShell } from "./SimF1Nav";

export const SimF1MarketFinancesPage: React.FC = () => {
  const {
    activeTeam,
    teams,
    f1Timestamp,
    sponsors,
    feederTeams,
    academyPlacements,
    isTeamPrincipal,
    firebaseUid,
    refreshBootstrap,
  } = useSimF1Store();

  const [offers, setOffers] = useState<SponsorOffer[]>([]);
  const [confirmOfferIdx, setConfirmOfferIdx] = useState<number | null>(null);
  const [scouting, setScouting] = useState<ScoutedDriverView[]>([]);
  const [feederStandings, setFeederStandings] = useState<FeederStanding[]>([]);
  const [feederTab, setFeederTab] = useState<
    "F2" | "F3" | "F4-Europe" | "F4-Americas" | "F4-Asia"
  >("F2");
  const [seriesFilter, setSeriesFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Contract Offer Modal state
  const [contractTarget, setContractTarget] =
    useState<ScoutedDriverView | null>(null);
  const [offerSeatType, setOfferSeatType] = useState<"Main" | "Reserve">(
    "Main",
  );
  const [offerSalaryM, setOfferSalaryM] = useState<number>(8);
  const [offerYears, setOfferYears] = useState<number>(2);

  // Academy Placement Modal state
  const [academyTarget, setAcademyTarget] = useState<ScoutedDriverView | null>(
    null,
  );
  const [academySeries, setAcademySeries] = useState<"F2" | "F3" | "F4">("F2");
  const [academyFeederTeamId, setAcademyFeederTeamId] = useState<number>(0);
  const [academyFeeM, setAcademyFeeM] = useState<number>(1.5);

  const [capLedger, setCapLedger] = useState<CostCapLedger[]>([]);
  const [cashLedger, setCashLedger] = useState<CashLedger[]>([]);
  const [msg, setMsg] = useState("");

  const loadData = async () => {
    if (!activeTeam) return;
    const [o, s, f, det] = await Promise.all([
      f1Service.getSponsorOffers(activeTeam.ID).catch(() => []),
      f1Service.getScoutingBoard(activeTeam.ID).catch(() => []),
      f1Service.getFeederStandings().catch(() => []),
      f1Service
        .getTeamDetails(activeTeam.ID)
        .catch(() => ({ capLedger: [], cashLedger: [] })),
    ]);
    setOffers(o);
    setScouting(s);
    setFeederStandings(f);
    setCapLedger(det.capLedger || []);
    setCashLedger(det.cashLedger || []);
  };

  useEffect(() => {
    loadData();
  }, [activeTeam]);

  const activeSponsor = sponsors.find(
    (s) =>
      s.F1TeamID === activeTeam?.ID &&
      s.Season === f1Timestamp?.Season &&
      s.IsActive,
  );

  const handleSignSponsor = async (offer: SponsorOffer) => {
    setMsg("");
    try {
      await f1Service.signSponsor(offer, firebaseUid);
      setConfirmOfferIdx(null);
      setMsg(`Signed ${offer.SponsorName} as Season ${offer.Season} Title Sponsor!`);
      await refreshBootstrap();
      await loadData();
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const handleScout = async (driverId: number) => {
    if (!activeTeam) return;
    setMsg("");
    try {
      await f1Service.scoutDriver(
        { f1TeamId: activeTeam.ID, driverId, pointsCost: 1 },
        firebaseUid,
      );
      setMsg("Scouting report unlocked for this season.");
      await refreshBootstrap();
      await loadData();
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const handleSubmitContractOffer = async () => {
    if (!activeTeam || !f1Timestamp || !contractTarget) return;
    setMsg("");
    try {
      await f1Service.signDriver(
        {
          f1TeamId: activeTeam.ID,
          driverId: contractTarget.driverId,
          seatType: offerSeatType,
          annualSalary: Math.round(offerSalaryM * 1_000_000),
          startSeason: f1Timestamp.Season,
          endSeason: f1Timestamp.Season + offerYears - 1,
        },
        firebaseUid,
      );
      setMsg(
        `Signed ${contractTarget.firstName} ${contractTarget.lastName} (${offerSeatType} seat, $${offerSalaryM}M/yr)!`,
      );
      setContractTarget(null);
      await refreshBootstrap();
      await loadData();
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const handleSubmitAcademyPlacement = async () => {
    if (!activeTeam || !f1Timestamp || !academyTarget || !academyFeederTeamId)
      return;
    setMsg("");
    try {
      await f1Service.signAcademyDriver(
        {
          f1TeamId: activeTeam.ID,
          driverId: academyTarget.driverId,
          feederSeries: academySeries,
          feederTeamId: academyFeederTeamId,
          placementFee: Math.round(academyFeeM * 1_000_000),
          season: f1Timestamp.Season,
        },
        firebaseUid,
      );
      setMsg(
        `Signed ${academyTarget.firstName} ${academyTarget.lastName} to Academy & placed in ${academySeries}!`,
      );
      setAcademyTarget(null);
      await refreshBootstrap();
      await loadData();
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  const filteredScouting = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scouting.filter((s) => {
      if (seriesFilter !== "All" && s.currentSeries !== seriesFilter)
        return false;
      if (
        q &&
        !`${s.firstName} ${s.lastName} ${s.nationality}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scouting, seriesFilter, searchQuery]);

  const visibleFeederStandings = useMemo(() => {
    return feederStandings.filter((st) => {
      if (feederTab === "F2") return st.Series === "F2";
      if (feederTab === "F3") return st.Series === "F3";
      if (feederTab === "F4-Europe")
        return st.Series === "F4" && st.Region === "Europe";
      if (feederTab === "F4-Americas")
        return st.Series === "F4" && st.Region === "Americas";
      if (feederTab === "F4-Asia")
        return st.Series === "F4" && st.Region === "Asia";
      return false;
    });
  }, [feederStandings, feederTab]);

  const teamAcademyCount = useMemo(
    () =>
      academyPlacements.filter(
        (a) => a.F1TeamID === activeTeam?.ID && a.IsActive,
      ).length,
    [academyPlacements, activeTeam],
  );

  return (
    <SimF1PageShell>
      {msg && (
        <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-950/60 px-4 py-2 text-sm text-amber-200">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Finances & Sponsors */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">
              Finances, Team Reputation &amp; Sponsors
            </h2>
            <div className="flex gap-3 text-xs">
              <span className="rounded bg-slate-800 px-2.5 py-1 text-sky-300">
                Reputation: {activeTeam?.Reputation ?? 70}/100
              </span>
              <span className="rounded bg-slate-800 px-2.5 py-1 text-emerald-400">
                Non-Cap Cash: $
                {((activeTeam?.NonCapCash || 0) / 1_000_000).toFixed(2)}M
              </span>
            </div>
          </div>

          <p className="mb-3 text-xs text-slate-400">
            Teams may sign <strong>one Title Sponsor</strong> per season (locked
            once signed). Meeting the sponsor&apos;s Constructors&apos; target
            pays the season-end bonus and boosts Reputation (+5). Failing the
            objective forfeits the bonus and drops Reputation (-8), reducing
            next season&apos;s offers.
          </p>

          {activeSponsor && (
            <div className="mb-4 rounded-xl border border-emerald-500/60 bg-emerald-950/30 p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    Locked Title Sponsor • Season {activeSponsor.Season}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-white">
                    {activeSponsor.SponsorName}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-slate-400">Total Earned So Far</div>
                  <div className="text-sm font-bold text-emerald-300">
                    ${(activeSponsor.TotalEarned / 1_000_000).toFixed(2)}M
                  </div>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-300 sm:grid-cols-4">
                <div>
                  <strong>Upfront:</strong> $
                  {(activeSponsor.UpfrontPayment / 1_000_000).toFixed(2)}M
                </div>
                <div>
                  <strong>Per Point:</strong> +$
                  {(activeSponsor.BonusPerPoint / 1000).toFixed(0)}k/pt
                </div>
                <div>
                  <strong>Podium / Win:</strong> +$
                  {(activeSponsor.PodiumBonus / 1_000_000).toFixed(2)}M / +$
                  {(activeSponsor.WinBonus / 1_000_000).toFixed(2)}M
                </div>
                <div>
                  <strong>Season Objective:</strong> Top{" "}
                  {activeSponsor.ConstructorsMin} (+$
                  {(activeSponsor.SeasonEndBonus / 1_000_000).toFixed(1)}M)
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {offers.map((o, idx) => {
              const isLocked = Boolean(activeSponsor);
              const isThisSigned =
                activeSponsor?.SponsorName === o.SponsorName;
              return (
                <div
                  key={idx}
                  className={`flex flex-col justify-between rounded-lg border p-3 text-xs ${
                    isThisSigned
                      ? "border-emerald-500/60 bg-emerald-950/20"
                      : isLocked
                        ? "border-slate-800 bg-slate-800/40 opacity-60"
                        : "border-slate-700 bg-slate-800/70"
                  }`}
                >
                  <div>
                    <div className="font-semibold text-white">
                      {o.SponsorName}
                    </div>
                    <ul className="mt-2 space-y-1 text-[11px] text-slate-300">
                      <li>
                        <strong>Upfront Cash:</strong> $
                        {(o.UpfrontPayment / 1_000_000).toFixed(2)}M paid
                        immediately
                      </li>
                      <li>
                        <strong>Points Payout:</strong> +$
                        {(o.BonusPerPoint / 1000).toFixed(0)}k per championship
                        point scored
                      </li>
                      <li>
                        <strong>Podium Bonus:</strong> +$
                        {(o.PodiumBonus / 1_000_000).toFixed(2)}M per P1–P3
                        finish
                      </li>
                      <li>
                        <strong>Win Bonus:</strong> +$
                        {(o.WinBonus / 1_000_000).toFixed(2)}M per Grand Prix
                        victory
                      </li>
                      <li className="text-amber-300">
                        <strong>Season Objective:</strong> Finish{" "}
                        {o.ConstructorsMin >= 11
                          ? "any position (P1–P11)"
                          : `Top ${o.ConstructorsMin} in Constructors'`} {" "}
                        to unlock +$
                        {(o.SeasonEndBonus / 1_000_000).toFixed(1)}M bonus
                      </li>
                    </ul>
                  </div>

                  {isLocked ? (
                    <button
                      type="button"
                      disabled
                      className="mt-3 rounded bg-slate-700 px-3 py-1.5 font-semibold text-slate-300 opacity-70"
                    >
                      {isThisSigned
                        ? "Signed Title Sponsor ✓"
                        : "Locked (1 Sponsor Max)"}
                    </button>
                  ) : confirmOfferIdx === idx ? (
                    <div className="mt-3 space-y-1.5 rounded border border-amber-500/50 bg-amber-950/40 p-2">
                      <div className="text-[11px] font-semibold text-amber-200">
                        Are you sure? This locks your Title Sponsor for Season{" "}
                        {o.Season}.
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={!isTeamPrincipal}
                          onClick={() => handleSignSponsor(o)}
                          className="flex-1 rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
                        >
                          Yes, Lock Deal
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmOfferIdx(null)}
                          className="rounded bg-slate-700 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!isTeamPrincipal}
                      onClick={() => setConfirmOfferIdx(idx)}
                      className="mt-3 rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
                    >
                      Sign Title Sponsor
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 text-[11px] sm:grid-cols-2">
            <div className="max-h-40 overflow-y-auto rounded bg-slate-800/50 p-2.5">
              <div className="mb-1 font-semibold text-slate-300">
                Recent Cost Cap Ledger
              </div>
              {capLedger.slice(0, 10).map((c) => (
                <div key={c.ID} className="flex justify-between py-0.5">
                  <span className="truncate">{c.Description}</span>
                  <span>-${(c.Amount / 1_000_000).toFixed(2)}M</span>
                </div>
              ))}
            </div>
            <div className="max-h-40 overflow-y-auto rounded bg-slate-800/50 p-2.5">
              <div className="mb-1 font-semibold text-slate-300">
                Recent Non-Cap Cash Ledger
              </div>
              {cashLedger.slice(0, 10).map((c) => (
                <div key={c.ID} className="flex justify-between py-0.5">
                  <span className="truncate">{c.Description}</span>
                  <span>${(c.Amount / 1_000_000).toFixed(2)}M</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scouting & Contract Market */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">
                Driver Scouting, Academy &amp; Contract Market
              </h2>
              <p className="text-xs text-slate-400">
                Scout unknown talent, negotiate F1 Main/Reserve contracts, or
                fund paid Academy placements (max 5 total, max 2 in F2).
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded bg-slate-800 px-3 py-1 font-semibold text-emerald-300">
                Academy Slots: {teamAcademyCount}/5
              </span>
              <span className="rounded bg-slate-800 px-3 py-1 font-semibold text-sky-300">
                Scouting Points Left: {activeTeam?.ScoutingPointsRemaining ?? 0}
              </span>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {["All", "F1", "F2", "F3", "F4"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSeriesFilter(tab)}
                  className={`rounded-lg px-3 py-1 font-semibold ${
                    seriesFilter === tab
                      ? "bg-red-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Search driver or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-56 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white"
            />
          </div>

          <div className="grid max-h-[420px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredScouting.map((s) => (
              <div
                key={s.driverId}
                className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-800/60 p-3 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-white">
                      {s.firstName} {s.lastName}
                    </span>
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                      {s.currentSeries} • Age {s.age}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {s.nationality}
                  </div>
                  {s.isScouted ? (
                    <div className="mt-2 grid grid-cols-4 gap-1 text-[10px] text-slate-300">
                      <span>PAC {s.pace}</span>
                      <span>QUA {s.qualifyingSkill}</span>
                      <span>RAC {s.racecraft}</span>
                      <span>POT {s.potential}</span>
                      <span>TYR {s.tyreManagement}</span>
                      <span>WET {s.wetWeather}</span>
                      <span>CON {s.consistency}</span>
                      <span>FDB {s.feedback}</span>
                    </div>
                  ) : (
                    <div className="mt-2 text-[11px] text-amber-300">
                      {s.estimatedBand}
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {!s.isScouted && (
                    <button
                      type="button"
                      disabled={!isTeamPrincipal}
                      onClick={() => handleScout(s.driverId)}
                      className="rounded bg-sky-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-sky-500 disabled:opacity-40"
                    >
                      Scout (1pt)
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!isTeamPrincipal}
                    onClick={() => {
                      setContractTarget(s);
                      setOfferSeatType("Main");
                      setOfferSalaryM(s.currentSeries === "F1" ? 10 : 2);
                      setOfferYears(2);
                    }}
                    className="rounded bg-emerald-700 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600 disabled:opacity-40"
                  >
                    Contract Offer
                  </button>
                  {(s.currentSeries === "F2" ||
                    s.currentSeries === "F3" ||
                    s.currentSeries === "F4") && (
                    <button
                      type="button"
                      disabled={!isTeamPrincipal}
                      onClick={() => {
                        const targetSeries =
                          s.currentSeries === "F4" ? "F3" : s.currentSeries;
                        const matching = feederTeams.filter(
                          (ft) => ft.Series === targetSeries,
                        );
                        setAcademyTarget(s);
                        setAcademySeries(targetSeries as "F2" | "F3" | "F4");
                        setAcademyFeederTeamId(matching[0]?.ID || 0);
                        setAcademyFeeM(targetSeries === "F2" ? 2.0 : 1.0);
                      }}
                      className="rounded bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-amber-500 disabled:opacity-40"
                    >
                      Academy
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feeder Series Standings (F2 / F3 / Regional F4) */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">
                Feeder Series Championships (F2, F3 &amp; Regional F4)
              </h2>
              <p className="text-xs text-slate-400">
                F2 &amp; F3 race on select Grand Prix weekends while Regional F4
                runs in the background for talent scouting.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  ["F2", "Formula 2"],
                  ["F3", "Formula 3"],
                  ["F4-Europe", "F4 Europe"],
                  ["F4-Americas", "F4 Americas"],
                  ["F4-Asia", "F4 Asia"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFeederTab(key)}
                  className={`rounded-lg px-3 py-1 font-semibold ${
                    feederTab === key
                      ? "bg-sky-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-800 text-slate-300">
                <tr>
                  <th className="px-3 py-2">Pos</th>
                  <th className="px-3 py-2">Driver</th>
                  <th className="px-3 py-2">Age</th>
                  <th className="px-3 py-2">Team</th>
                  <th className="px-3 py-2 text-right">Pts</th>
                  <th className="px-3 py-2 text-right">Wins</th>
                  <th className="px-3 py-2 text-right">Podiums</th>
                </tr>
              </thead>
              <tbody>
                {visibleFeederStandings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-3 py-4 text-center text-slate-400"
                    >
                      No standings recorded yet for this series.
                    </td>
                  </tr>
                ) : (
                  visibleFeederStandings.map((st, idx) => (
                    <tr
                      key={st.ID}
                      className="border-t border-slate-800/80 hover:bg-slate-800/40"
                    >
                      <td className="px-3 py-1.5 font-bold text-slate-400">
                        P{idx + 1}
                      </td>
                      <td className="px-3 py-1.5 font-medium text-white">
                        {st.driverName || `Driver #${st.DriverID}`}
                      </td>
                      <td className="px-3 py-1.5 text-slate-400">
                        {st.age || "-"}
                      </td>
                      <td className="px-3 py-1.5 text-slate-300">
                        {st.feederTeamName || `Team #${st.FeederTeamID}`}
                      </td>
                      <td className="px-3 py-1.5 text-right font-bold text-amber-300">
                        {st.Points}
                      </td>
                      <td className="px-3 py-1.5 text-right text-slate-300">
                        {st.Wins}
                      </td>
                      <td className="px-3 py-1.5 text-right text-slate-300">
                        {st.Podiums}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Contract Offer Modal */}
      {contractTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 text-xs">
            <h3 className="text-base font-bold text-white">
              Contract Offer — {contractTarget.firstName}{" "}
              {contractTarget.lastName}
            </h3>
            <p className="mt-1 text-slate-400">
              {contractTarget.currentSeries} • Age {contractTarget.age} •
              Non-Cap Cash: $
              {((activeTeam?.NonCapCash || 0) / 1_000_000).toFixed(2)}M
            </p>
            <div className="mt-4 space-y-3">
              <label className="block">
                Seat Type
                <select
                  value={offerSeatType}
                  onChange={(e) =>
                    setOfferSeatType(e.target.value as "Main" | "Reserve")
                  }
                  className="mt-1 w-full rounded bg-slate-800 p-2 text-white"
                >
                  <option value="Main">Main Race Seat</option>
                  <option value="Reserve">Reserve / Test Driver</option>
                </select>
              </label>
              <label className="block">
                Annual Salary ($M)
                <input
                  type="number"
                  min={0.5}
                  max={60}
                  step={0.5}
                  value={offerSalaryM}
                  onChange={(e) => setOfferSalaryM(Number(e.target.value))}
                  className="mt-1 w-full rounded bg-slate-800 p-2 text-white"
                />
              </label>
              <label className="block">
                Contract Length (Seasons)
                <select
                  value={offerYears}
                  onChange={(e) => setOfferYears(Number(e.target.value))}
                  className="mt-1 w-full rounded bg-slate-800 p-2 text-white"
                >
                  <option value={1}>1 Season</option>
                  <option value={2}>2 Seasons</option>
                  <option value={3}>3 Seasons</option>
                  <option value={4}>4 Seasons</option>
                </select>
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setContractTarget(null)}
                className="rounded bg-slate-700 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitContractOffer}
                className="rounded bg-emerald-600 px-4 py-1.5 font-semibold text-white hover:bg-emerald-500"
              >
                Submit Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Academy Paid Placement Modal */}
      {academyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 text-xs">
            <h3 className="text-base font-bold text-white">
              Sign to Driver Academy — {academyTarget.firstName}{" "}
              {academyTarget.lastName}
            </h3>
            <p className="mt-1 text-slate-400">
              Paid placements grant first refusal on F1 promotion (max 5
              academy drivers, max 2 in F2).
            </p>
            <div className="mt-4 space-y-3">
              <label className="block">
                Target Feeder Series
                <select
                  value={academySeries}
                  onChange={(e) => {
                    const nextS = e.target.value as "F2" | "F3" | "F4";
                    setAcademySeries(nextS);
                    const matching = feederTeams.filter(
                      (ft) => ft.Series === nextS,
                    );
                    setAcademyFeederTeamId(matching[0]?.ID || 0);
                  }}
                  className="mt-1 w-full rounded bg-slate-800 p-2 text-white"
                >
                  <option value="F2">Formula 2</option>
                  <option value="F3">Formula 3</option>
                  <option value="F4">Regional F4</option>
                </select>
              </label>
              <label className="block">
                Feeder Team Placement
                <select
                  value={academyFeederTeamId}
                  onChange={(e) =>
                    setAcademyFeederTeamId(Number(e.target.value))
                  }
                  className="mt-1 w-full rounded bg-slate-800 p-2 text-white"
                >
                  {feederTeams
                    .filter((ft) => ft.Series === academySeries)
                    .map((ft) => (
                      <option key={ft.ID} value={ft.ID}>
                        {ft.Name} (Car {ft.CarRating})
                      </option>
                    ))}
                </select>
              </label>
              <label className="block">
                Placement Fee ($M Non-Cap Cash)
                <input
                  type="number"
                  min={0.25}
                  max={10}
                  step={0.25}
                  value={academyFeeM}
                  onChange={(e) => setAcademyFeeM(Number(e.target.value))}
                  className="mt-1 w-full rounded bg-slate-800 p-2 text-white"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAcademyTarget(null)}
                className="rounded bg-slate-700 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitAcademyPlacement}
                className="rounded bg-amber-600 px-4 py-1.5 font-semibold text-white hover:bg-amber-500"
              >
                Sign &amp; Place Driver
              </button>
            </div>
          </div>
        </div>
      )}
    </SimF1PageShell>
  );
};
