# SimF1

## Simulation Formula 1 World Championship

## Table of Contents

- [Overview](#overview)
- [Team Roles & Permissions](#team-roles--permissions)
- [Pre-Season & Car Development](#pre-season--car-development)
- [ATR Wind Tunnel & CFD Periods](#atr-wind-tunnel--cfd-periods)
- [Power Unit Department & Component Pools](#power-unit-department--component-pools)
- [Race Weekends & Practice Trims](#race-weekends--practice-trims)
- [Pit & Tyre Strategy](#pit--tyre-strategy)
- [Finances, Cost Cap & Title Sponsors](#finances-cost-cap--title-sponsors)
- [Driver Scouting, Academy & Feeder Series](#driver-scouting-academy--feeder-series)
- [The Track & Discord Streams](#the-track--discord-streams)

## Overview

SimF1 is Simulation Sports Network's Formula 1 management and racing simulation featuring all **11 constructors**, a **24-round 2027 calendar** (including Sprint weekends), **Pre-Season Testing**, **Car & Power Unit R&D**, **Financial Cost Cap management**, and **F2 / F3 / Regional F4** feeder series.

## Team Roles & Permissions

Each team can assign up to three specialized staff roles (a **Team Principal** must be assigned before other roles):

- **Team Principal:** Full team administrator. Signs drivers, negotiates Title Sponsors, manages Driver Academy placements, sets driver training focuses, and can override any department.
- **Chief Designer:** Leads Week 1 initial car concept design, weekly Car R&D packages, Next-Season car development, and Power Unit department tuning.
- **Race Engineer:** Configures Practice Trims (or 10 Pre-Season Test settings), Race Pit & Tyre Strategy, and PU component swaps.

## Pre-Season & Car Development

1. **Pre-Season Week 1 (Initial Build Concept):**
   - Allocate **225 points** across the 6 car departments (**Chassis**, **Suspension**, **Aero**, **Gearbox**, **Brakes**, **Engine**), with a minimum of **25** and maximum of **50** per department.
   - Choose an initial **Handling Balance Shift** (Oversteer vs. Neutral vs. Understeer) to match your drivers' preferences.
2. **Pre-Season Weeks 2–5 (Weekly Upgrades):**
   - Commission **1 upgrade per week**. Pre-season packages apply immediately to build your car toward 100%.
3. **Pre-Season Week 6 (Timed Pre-Season Test):**
   - Submit **10 Test Settings** per driver (including tyre compound `Soft`, `Medium`, or `Hard`) in **Race Weekend** (or via **Calendar**).
   - Runs as a **04:00:00 countdown session** producing benchmark lap times, crash/reliability Red Flags, and live track telemetry.
4. **In-Season Upgrades:**
   - **Aero, Suspension, and Brakes** take **2 weeks** to manufacture.
   - **Chassis, Gearbox, and Engine** take **3 weeks** to manufacture.
   - **Engine and Gearbox** upgrades are dyno/rig-developed and require **0 Wind Tunnel Hours** and **0 CFD Items**.
   - **Compatibility & Overheating:** Over-developing one department while neglecting others reduces compatibility gains and can trigger overheating warnings.

## ATR Wind Tunnel & CFD Periods

Wind Tunnel Hours and CFD Items are allocated across **6 ATR Periods** per season based on previous season Constructors' finish (inverted — lower-ranked teams receive more testing time):

- **Period 1:** Pre-Season + Rounds 1–4 (Ends after Round 4)
- **Period 2:** Rounds 5–8 (Ends after Round 8)
- **Period 3:** Rounds 9–12 (Ends after Round 12)
- **Period 4:** Rounds 13–16 (Ends after Round 16)
- **Period 5:** Rounds 17–20 (Ends after Round 20)
- **Period 6:** Rounds 21–24 (Ends after Round 24)

If you run out of Wind Tunnel or CFD time in a period, you can still develop parts with `0` WT / `0` CFD for a reduced base gain, or focus on **Engine** / **Gearbox** dyno upgrades.

## Power Unit Department & Component Pools

- All engines start from an equal baseline, but teams tune **300 points** across 5 Power Unit traits (**Peak Power**, **Driveability**, **ERS Recovery**, **Fuel Efficiency**, **Reliability**).
- Each driver manages a pool of **4 ICE**, **4 Turbo**, **4 MGU-K**, and **2 Energy Store** units.
- Components accumulate wear every session, reducing bhp output. Running the **PU Dyno** shows exact `bhp` and lap-time delta before swapping parts.
- Purchasing additional components beyond the seasonal allocation incurs a **grid penalty** if mounted at the start of a race weekend.

## Race Weekends & Practice Trims

- **Normal Weekends:** Submit **3 Qualifying Trims** and **3 Race Trims** per driver.
- **Sprint Weekends:** Submit **2 Qualifying Trims** and **2 Race Trims** per driver.
- During Practice, the simulator evaluates every trim (factoring pace, driver handling preference, tyre degradation, and fuel efficiency) and automatically selects the **Best Qualifying Trim** and **Best Race Trim** for the weekend.
- Missed deadlines automatically fall back to a competitive per-track preset.

## Pit & Tyre Strategy

- Plan your **Starting Compound** (`Soft`, `Medium`, `Hard`), **Planned Stops (1–3)**, **Pit Window Laps**, and **Safety Car Early Pit Wear Threshold**.
- **Tyre Wear Curve:**
  - **50% wear:** Pace begins to degrade.
  - **75% wear:** Heavy degradation.
  - **90% wear:** High puncture risk.
  - **100% wear:** Tyre failure.

## Finances, Cost Cap & Title Sponsors

- **Cost Cap ($135M):** Covers car development and crash/chassis repair costs. Exceeding the cap triggers Commissioner breach reviews (fines, ATR reductions, or points deductions).
- **Non-Cap Cash:** Covers driver salaries, buyouts, scouting, Academy placements, and receives **Constructors' Prize Pool** payouts and **Title Sponsor** payments.
- **Title Sponsors:** Teams may sign **one Title Sponsor per season** (locked once confirmed). Choose between guaranteed upfront cash or high-risk performance bonuses (per point, podium, win, and Constructors' finish objective).

## Driver Scouting, Academy & Feeder Series

- **Scouting:** Teams receive limited **Scouting Points** each season to reveal exact attributes and potential of unscouted F1, F2, F3, and F4 drivers.
- **Driver Academy:** Sign up to **5 Academy Drivers** (maximum **2 in F2**) with paid placements in F2/F3 teams, granting first refusal on promotion and F1 loan options.
- **Feeder Rules:** F2 and F3 champions are promoted and barred from dropping back down; drivers with more than **5 F1 race starts** cannot sign for F2 teams.

## The Track & Discord Streams

- **The Track:** Replay any completed Grand Prix or Sprint lap-by-lap on a live circuit visualizer showing all 22 cars in team colors, live timing gaps, tyre compounds, pit stops, Safety Cars/VSCs/Red Flags, and overtake commentary.
- **Discord Streams:** Qualifying classifications, 4-hour Pre-Season Test countdown feeds, and lap-by-lap Race Streams can be previewed in **Race Weekend** / **The Track** and published to Discord when configured by the Commissioner.
