import { useEffect, useState } from "react";
import Phase2Layout from "../components/Phase2Layout";

import {
  getWaterZones,
  getWaterSchedules,
  getWaterTanks,
  getWaterLeakReports,
  getWaterConsumption,
} from "../services/api";


function StatCard({
  title,
  value,
  subtitle,
  icon,
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold text-white">
            {value}
          </p>

          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}


function getLocalDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(
    now.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    now.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


function WaterDashboardPage({ onNavigate }) {
  const [zones, setZones] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [tanks, setTanks] = useState([]);
  const [leakReports, setLeakReports] = useState([]);
  const [consumption, setConsumption] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = getLocalDate();


  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      try {
        setLoading(true);
        setError("");

        const [
          zonesData,
          schedulesData,
          tanksData,
          leaksData,
          consumptionData,
        ] = await Promise.all([
          getWaterZones(),

          getWaterSchedules({
            supplyDate: today,
          }),

          getWaterTanks(),

          getWaterLeakReports(),

          getWaterConsumption({
            consumptionDate: today,
          }),
        ]);

        if (!isMounted) {
          return;
        }

        setZones(
          Array.isArray(zonesData)
            ? zonesData
            : []
        );

        setSchedules(
          Array.isArray(schedulesData)
            ? schedulesData
            : []
        );

        setTanks(
          Array.isArray(tanksData)
            ? tanksData
            : []
        );

        setLeakReports(
          Array.isArray(leaksData)
            ? leaksData
            : []
        );

        setConsumption(
          Array.isArray(consumptionData)
            ? consumptionData
            : []
        );
      } catch (err) {
        if (!isMounted) {
          return;
        }

        setError(
          err.message ||
            "Failed to load water dashboard data."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [today]);


  /* =========================
     DASHBOARD STATISTICS
  ========================= */

  const totalZones = zones.length;

  const activeZones = zones.filter(
    (zone) =>
      zone.status?.toLowerCase() ===
      "active"
  ).length;

  const totalTanks = tanks.length;

  const todaySupply = schedules.length;

  const pendingLeaks = leakReports.filter(
    (report) =>
      report.status?.toLowerCase() ===
      "pending"
  ).length;

  const totalConsumptionToday =
    consumption.reduce(
      (total, record) =>
        total +
        Number(
          record.total_liters_consumed || 0
        ),
      0
    );


  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="water-dashboard"
      title="Water Supply Management"
    >

      {/* =========================
          PAGE HEADER
      ========================= */}

      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Phase 3
          </p>

          <h2 className="mt-2 text-3xl font-bold text-white">
            Water Dashboard
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Monitor water zones, supply schedules,
            tanks, leakage reports, and daily
            consumption.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-[10px] uppercase tracking-wider text-slate-500">
            Today
          </p>

          <p className="mt-1 text-sm font-semibold text-white">
            {today}
          </p>
        </div>

      </div>


      {/* =========================
          ERROR
      ========================= */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}


      {/* =========================
          STATISTICS
      ========================= */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <StatCard
          title="Total Water Zones"
          value={
            loading
              ? "..."
              : totalZones
          }
          subtitle="All registered zones"
          icon="💧"
        />


        <StatCard
          title="Active Water Zones"
          value={
            loading
              ? "..."
              : activeZones
          }
          subtitle="Currently active"
          icon="✓"
        />


        <StatCard
          title="Total Water Tanks"
          value={
            loading
              ? "..."
              : totalTanks
          }
          subtitle="Registered tanks"
          icon="▱"
        />


        <StatCard
          title="Water Supply Today"
          value={
            loading
              ? "..."
              : todaySupply
          }
          subtitle="Scheduled supply records"
          icon="◷"
        />


        <StatCard
          title="Pending Leakage Reports"
          value={
            loading
              ? "..."
              : pendingLeaks
          }
          subtitle="Requires attention"
          icon="⚠"
        />


        <StatCard
          title="Total Consumption Today"
          value={
            loading
              ? "..."
              : `${totalConsumptionToday.toLocaleString()} L`
          }
          subtitle="Recorded consumption"
          icon="▤"
        />

      </div>


      {/* =========================
          WATER MANAGEMENT
      ========================= */}

      <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">

        <div className="mb-5">
          <h3 className="text-base font-semibold text-white">
            Water Management
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Access the different water management
            modules.
          </p>
        </div>


        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

          {/* Water Zones */}

          <button
            type="button"
            onClick={() =>
              onNavigate("water-zones")
            }
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
          >
            <p className="text-sm font-semibold text-white">
              Water Zones
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Manage water distribution zones.
            </p>
          </button>


          {/* Supply Schedule */}

          <button
            type="button"
            onClick={() =>
              onNavigate("water-schedules")
            }
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
          >
            <p className="text-sm font-semibold text-white">
              Supply Schedule
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Manage daily water supply schedules.
            </p>
          </button>


          {/* Water Tanks */}

          <button
            type="button"
            onClick={() =>
              onNavigate("water-tanks")
            }
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
          >
            <p className="text-sm font-semibold text-white">
              Water Tanks
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Monitor water tank levels and status.
            </p>
          </button>


          {/* Leakage Reports */}

          <button
            type="button"
            onClick={() =>
              onNavigate("water-leaks")
            }
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
          >
            <p className="text-sm font-semibold text-white">
              Leakage Reports
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Track reported water leakages.
            </p>
          </button>


          {/* Consumption Reports */}

          <button
            type="button"
            onClick={() =>
              onNavigate(
                "water-consumption"
              )
            }
            className="rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:bg-white/10"
          >
            <p className="text-sm font-semibold text-white">
              Consumption Reports
            </p>

            <p className="mt-1 text-xs text-slate-500">
              View daily and zone-wise consumption.
            </p>
          </button>

        </div>

      </div>

    </Phase2Layout>
  );
}

export default WaterDashboardPage;