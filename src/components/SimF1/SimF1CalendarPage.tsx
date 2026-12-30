import React from "react";
import { useNavigate } from "react-router-dom";
import routes from "../../_constants/routes";
import { useSimF1Store } from "../../context/SimF1Context";
import { SimF1PageShell } from "./SimF1Nav";

export const SimF1CalendarPage: React.FC = () => {
  const { calendar, f1Timestamp } = useSimF1Store();
  const navigate = useNavigate();

  return (
    <SimF1PageShell>
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">
              {f1Timestamp?.Season || 2027} Formula 1 Calendar &amp; Pre-Season
              Testing
            </h2>
            <p className="text-xs text-slate-400">
              Includes the 04:00:00 timed Pre-Season Test and all 24 Grand Prix
              weekends.
            </p>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-sky-300">
            Current: {f1Timestamp?.Phase.toUpperCase()} • Week{" "}
            {f1Timestamp?.Week}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {calendar.map((w) => {
            const isTest = Boolean(w.IsPreseasonTest || w.RoundNumber === 0);
            const isCurrent =
              (isTest &&
                f1Timestamp?.Phase === "preseason" &&
                f1Timestamp?.IsPreseasonTesting) ||
              (!isTest &&
                f1Timestamp?.Phase === "inseason" &&
                f1Timestamp?.Week === w.RoundNumber);

            return (
              <div
                key={w.ID}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  isTest
                    ? "border-amber-500/50 bg-amber-950/20"
                    : isCurrent
                      ? "border-red-500/60 bg-red-950/20"
                      : "border-slate-800 bg-slate-800/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                        isTest
                          ? "bg-amber-600 text-white"
                          : "bg-slate-700 text-slate-200"
                      }`}
                    >
                      {isTest ? "Pre-Season Test" : `Round ${w.RoundNumber}`}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        w.Status === "Completed"
                          ? "text-emerald-400"
                          : isCurrent
                            ? "text-amber-300"
                            : "text-slate-400"
                      }`}
                    >
                      {w.Status}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-white">
                    {w.GrandPrix}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {w.CircuitName} • {w.Country}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">
                      {isTest ? "04:00:00 Timed Session" : `${w.Laps} Laps`}
                    </span>
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-slate-300">
                      {w.BaseWeather}
                    </span>
                    {w.IsSprint && (
                      <span className="rounded bg-purple-900/70 px-2 py-0.5 text-purple-200">
                        Sprint
                      </span>
                    )}
                    {w.HasF2 && (
                      <span className="rounded bg-sky-900/60 px-2 py-0.5 text-sky-200">
                        F2
                      </span>
                    )}
                    {w.HasF3 && (
                      <span className="rounded bg-indigo-900/60 px-2 py-0.5 text-indigo-200">
                        F3
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`${routes.F1_WEEKEND}?round=${w.RoundNumber}`)
                  }
                  className={`mt-4 w-full rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${
                    isTest
                      ? "bg-amber-600 hover:bg-amber-500"
                      : "bg-red-600 hover:bg-red-500"
                  }`}
                >
                  {isTest ? "Open Test Session" : "Open Race Weekend"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </SimF1PageShell>
  );
};
